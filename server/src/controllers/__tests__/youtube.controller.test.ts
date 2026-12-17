import { Request, Response, NextFunction } from 'express';
import { youtubeController } from '../youtube.controller';
import { settingsService } from '../../services/settings.service';
import { youtubeService } from '../../services/youtube.service';
import { prisma } from '../../lib/prisma';
import { videoQueue } from '../../queues/video.queue';
import { AppError } from '../../errors/app-error';

jest.mock('../../services/settings.service', () => ({
  settingsService: {
    getSettings: jest.fn(),
  },
}));

jest.mock('../../services/youtube.service', () => ({
  youtubeService: {
    getVideoMetadata: jest.fn(),
  },
}));

jest.mock('../../lib/prisma', () => ({
  prisma: {
    file: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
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
    };
    mockNext = jest.fn() as unknown as NextFunction;
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('processVideo', () => {
    it('should call next with 401 AppError if user email is missing', async () => {
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(401);
    });

    it('should call next with 400 AppError if user settings not found', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue(null);
      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(400);
    });

    it('should call next with 409 AppError if the same user and video is already processing', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        settings: { storageProvider: 'GITHUB' },
        githubIntegration: { repoName: 'repo', encryptedToken: 'token' },
        llmApiKeys: [{ provider: 'GEMINI', encryptedApiKey: 'key' }],
      });
      (prisma.file.findFirst as jest.Mock).mockResolvedValue({ id: 99, status: 'PROCESSING' });

      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);

      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(409);
      expect(videoQueue.add).not.toHaveBeenCalled();
    });

    it('should enqueue job and return 202 for GITHUB storage', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.body = { youtubeLink: 'https://youtube.com/watch?v=12345678901' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        settings: { storageProvider: 'GITHUB' },
        githubIntegration: { repoName: 'repo', encryptedToken: 'token' },
        llmApiKeys: [{ provider: 'GEMINI', encryptedApiKey: 'key' }],
      });
      (youtubeService.getVideoMetadata as jest.Mock).mockResolvedValue({
        title: 'Test Video',
        channelName: 'Test Channel',
        channelUrl: 'https://youtube.com/@test',
        thumbnail: 'https://img.youtube.com/vi/123/default.jpg',
      });
      (prisma.file.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.file.create as jest.Mock).mockResolvedValue({ id: 10 });
      (videoQueue.add as jest.Mock).mockResolvedValue({ id: 'job-123' });

      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);

      expect(videoQueue.add).toHaveBeenCalledWith('process-video', {
        fileId: 10,
        filename: expect.stringMatching(/^Test Video-\d+\.md$/),
        youtubeLink: 'https://youtube.com/watch?v=12345678901',
        email: 'test@test.com',
        userId: 1,
        storageProvider: 'GITHUB',
      });
      expect(mockRes.status).toHaveBeenCalledWith(202);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          jobId: 'job-123',
          fileId: 10,
          status: 'queued',
        },
        message: 'Video processing started in the background.',
      });
    });

    it('should enqueue job and return 202 for S3 storage', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.body = {
        youtubeLink: 'https://youtube.com/watch?v=12345678901',
        storageProvider: 'S3',
      };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        settings: { storageProvider: 'GITHUB' },
        s3Integration: {
          bucket: 'b',
          region: 'r',
          accessKeyId: 'ak',
          secretAccessKey: 'sk',
        },
        llmApiKeys: [{ provider: 'GEMINI', encryptedApiKey: 'key' }],
      });
      (youtubeService.getVideoMetadata as jest.Mock).mockResolvedValue({
        title: 'Test Video',
        channelName: 'Test Channel',
        channelUrl: 'https://youtube.com/@test',
        thumbnail: 'https://img.youtube.com/vi/123/default.jpg',
      });
      (prisma.file.create as jest.Mock).mockResolvedValue({ id: 11 });
      (videoQueue.add as jest.Mock).mockResolvedValue({ id: 'job-456' });

      await youtubeController.processVideo(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);

      expect(videoQueue.add).toHaveBeenCalledWith('process-video', {
        fileId: 11,
        filename: expect.stringMatching(/^Test Video-\d+\.md$/),
        youtubeLink: 'https://youtube.com/watch?v=12345678901',
        email: 'test@test.com',
        userId: 1,
        storageProvider: 'S3',
      });
      expect(mockRes.status).toHaveBeenCalledWith(202);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          jobId: 'job-456',
          fileId: 11,
          status: 'queued',
        },
        message: 'Video processing started in the background.',
      });
    });
  });

  describe('getJobStatus', () => {
    it('should call next with 404 AppError if job is not found', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.params = { jobId: 'job-999' };
      (videoQueue.getJob as jest.Mock).mockResolvedValue(null);

      await youtubeController.getJobStatus(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(404);
    });

    it('should return job state and progress', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.params = { jobId: 'job-123' };
      (videoQueue.getJob as jest.Mock).mockResolvedValue({
        id: 'job-123',
        data: { email: 'test@test.com' },
        getState: jest.fn().mockResolvedValue('active'),
        progress: 65,
        returnvalue: undefined,
        failedReason: undefined,
      });

      await youtubeController.getJobStatus(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          jobId: 'job-123',
          state: 'active',
          progress: 65,
          result: undefined,
          failedReason: undefined,
        },
      });
    });
  });
});
