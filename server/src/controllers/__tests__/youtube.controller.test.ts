import { Request, Response, NextFunction } from 'express';
import { youtubeController } from '../youtube.controller';
import { settingsService } from '../../services/settings.service';
import { videoQueue } from '../../queues/video.queue';

jest.mock('../../services/settings.service', () => ({
  settingsService: {
    getSettings: jest.fn(),
  },
}));

jest.mock('../../queues/video.queue', () => ({
  videoQueue: {
    add: jest.fn(),
    getJob: jest.fn(),
  },
}));

describe('YouTube Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
      params: {},
      user: { email: 'test@test.com' } as any,
    };
    mockNext = jest.fn() as unknown as NextFunction;
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('processVideo', () => {
    it('should return 400 if youtubeLink is missing', async () => {
      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 401 if user email is missing', async () => {
      mockReq.user = undefined;
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 400 if user settings not found', async () => {
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue(null);
      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should enqueue job and return 202 for GITHUB storage', async () => {
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        githubIntegration: { repoName: 'repo', encryptedToken: 'token' },
        settings: { storageProvider: 'GITHUB' },
      });
      (videoQueue.add as jest.Mock).mockResolvedValue({ id: 'job-123' });

      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);

      expect(videoQueue.add).toHaveBeenCalledWith('process-video', {
        youtubeLink: 'https://youtube.com/watch?v=12345678901',
        email: 'test@test.com',
        userId: 1,
        storageProvider: 'GITHUB',
      });
      expect(mockRes.status).toHaveBeenCalledWith(202);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          jobId: 'job-123',
          status: 'queued',
        })
      );
    });

    it('should enqueue job and return 202 for S3 storage', async () => {
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        s3Integration: {
          bucket: 'b',
          region: 'r',
          accessKeyId: 'a',
          secretAccessKey: 's',
        },
        settings: { storageProvider: 'S3' },
      });
      (videoQueue.add as jest.Mock).mockResolvedValue({ id: 'job-456' });

      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);

      expect(videoQueue.add).toHaveBeenCalledWith('process-video', {
        youtubeLink: 'https://youtube.com/watch?v=12345678901',
        email: 'test@test.com',
        userId: 1,
        storageProvider: 'S3',
      });
      expect(mockRes.status).toHaveBeenCalledWith(202);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          jobId: 'job-456',
          status: 'queued',
        })
      );
    });
  });

  describe('getJobStatus', () => {
    it('should return 404 if job is not found', async () => {
      mockReq.params = { jobId: 'missing-id' };
      (videoQueue.getJob as jest.Mock).mockResolvedValue(null);

      await youtubeController.getJobStatus(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return job state and progress', async () => {
      mockReq.params = { jobId: 'job-123' };
      (videoQueue.getJob as jest.Mock).mockResolvedValue({
        id: 'job-123',
        progress: 65,
        returnvalue: undefined,
        failedReason: undefined,
        getState: jest.fn().mockResolvedValue('active'),
      });

      await youtubeController.getJobStatus(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.json).toHaveBeenCalledWith({
        jobId: 'job-123',
        state: 'active',
        progress: 65,
        result: undefined,
        failedReason: undefined,
      });
    });
  });
});
