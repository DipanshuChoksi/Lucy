import { Request, Response, NextFunction } from 'express';
import { settingsController } from '../settings.controller';
import { settingsService } from '../../services/settings.service';
import { AppError } from '../../errors/app-error';

jest.mock('../../services/settings.service', () => ({
  settingsService: {
    getSettings: jest.fn(),
    updateSettings: jest.fn(),
  },
}));

jest.mock('../../services/usage.service', () => ({
  usageService: {
    getUserUsage: jest.fn().mockResolvedValue([]),
  },
}));

describe('Settings Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      query: {},
      body: {},
    };
    mockNext = jest.fn() as unknown as NextFunction;
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('getSettings', () => {
    it('should call next with 401 AppError if user email is missing', async () => {
      await settingsController.getSettings(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(401);
    });

    it('should call next with 404 AppError if user not found', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue(null);
      await settingsController.getSettings(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(404);
    });

    it('should return settings', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      (settingsService.getSettings as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@test.com',
        githubIntegration: { encryptedToken: 'token', repoName: 'repo' },
        s3Integration: { accessKeyId: 'key', secretAccessKey: 'secret', bucket: 'b', region: 'r' },
        settings: { techStack: 'stack', storageProvider: 'S3', customPrompt: '' },
      });
      await settingsController.getSettings(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: {
          id: 1,
          email: 'test@test.com',
          githubToken: { isSet: true, last4: 'oken' },
          obsidianRepo: 'repo',
          techStack: 'stack',
          customPrompt: '',
          storageProvider: 'S3',
          s3Bucket: 'b',
          s3Region: 'r',
          s3AccessKeyId: { isSet: true, last4: 'key' },
          s3SecretAccessKey: { isSet: true, last4: 'cret' },
          llmProvider: 'GEMINI',
          llmModel: 'gemini-2.5-flash-lite',
          llmApiKey: { isSet: false, last4: null },
          modelUsage: [],
        },
      });
    });
  });

  describe('updateSettings', () => {
    it('should call next with 401 AppError if user email is missing', async () => {
      await settingsController.updateSettings(mockReq as Request, mockRes as Response, mockNext);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(401);
    });

    it('should update settings and return them', async () => {
      (mockReq as any).user = { email: 'test@test.com' };
      mockReq.body = { githubToken: 'new_token' };
      (settingsService.updateSettings as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@test.com',
        githubIntegration: { encryptedToken: 'new_token', repoName: 'repo' },
      });
      await settingsController.updateSettings(mockReq as Request, mockRes as Response, mockNext);
      expect(settingsService.updateSettings).toHaveBeenCalledWith('test@test.com', {
        githubToken: 'new_token',
        obsidianRepo: undefined,
        storageProvider: undefined,
        customPrompt: undefined,
        s3Bucket: undefined,
        s3Region: undefined,
        s3AccessKeyId: undefined,
        s3SecretAccessKey: undefined,
      });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Settings updated successfully.',
        })
      );
    });
  });
});
