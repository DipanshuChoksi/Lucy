import { Job } from 'bullmq';
import { processVideoJob } from '../video.worker';
import { VideoProcessingJobData, VideoProcessingJobResult } from '../../queues/video.queue';
import { youtubeService } from '../../services/youtube.service';
import { contentService } from '../../services/content.service';
import { settingsService } from '../../services/settings.service';
import { prisma } from '../../lib/prisma';
import { GitHubStorageAdapter } from '../../services/storage/github.adapter';
import { S3StorageAdapter } from '../../services/storage/s3.adapter';

jest.mock('../../queues/video.queue', () => ({
  VIDEO_QUEUE_NAME: 'video-processing',
  videoQueue: { add: jest.fn(), getJob: jest.fn() },
}));

jest.mock('../../services/youtube.service', () => ({
  youtubeService: {
    extractText: jest.fn(),
    getVideoMetadata: jest.fn(),
  },
}));

jest.mock('../../services/content.service', () => ({
  contentService: {
    processContent: jest.fn(),
  },
}));

jest.mock('../../services/settings.service', () => ({
  settingsService: {
    getSettings: jest.fn(),
  },
}));

jest.mock('../../lib/prisma', () => ({
  prisma: {
    file: {
      create: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('../../services/storage/github.adapter');
jest.mock('../../services/storage/s3.adapter');

describe('Video Worker', () => {
  const createMockJob = (
    data: VideoProcessingJobData
  ): Job<VideoProcessingJobData, VideoProcessingJobResult> =>
    ({
      id: 'job-1',
      data,
      updateProgress: jest.fn().mockResolvedValue(undefined),
    } as unknown as Job<VideoProcessingJobData, VideoProcessingJobResult>);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw if transcript extraction returns empty', async () => {
    (youtubeService.extractText as jest.Mock).mockResolvedValue('');
    const job = createMockJob({
      youtubeLink: 'https://youtube.com/watch?v=12345678901',
      email: 'test@test.com',
      userId: 1,
      fileId: 1,
      filename: 'test.md',
      storageProvider: 'GITHUB',
    });

    await expect(processVideoJob(job)).rejects.toThrow(
      'Could not extract transcript'
    );
  });

  it('should process video and push to GITHUB', async () => {
    (youtubeService.extractText as jest.Mock).mockResolvedValue('transcript');
    (contentService.processContent as jest.Mock).mockResolvedValue('notes');
    (youtubeService.getVideoMetadata as jest.Mock).mockResolvedValue({
      title: 'Video Title',
      channelName: 'Channel',
      channelUrl: 'url',
      thumbnail: 'thumb',
    });
    (settingsService.getSettings as jest.Mock).mockResolvedValue({
      id: 1,
      githubIntegration: { repoName: 'repo', encryptedToken: 'token' },
      llmApiKeys: [{ provider: 'GEMINI', encryptedApiKey: 'key' }],
    });

    const mockPush = jest.fn().mockResolvedValue(true);
    (GitHubStorageAdapter as jest.Mock).mockImplementation(() => ({
      pushToRepository: mockPush,
    }));

    const job = createMockJob({
      youtubeLink: 'https://youtube.com/watch?v=12345678901',
      email: 'test@test.com',
      userId: 1,
      fileId: 1,
      filename: 'test.md',
      storageProvider: 'GITHUB',
    });

    const result = await processVideoJob(job);

    expect(mockPush).toHaveBeenCalledWith('repo', 'test.md', 'notes');
    expect(prisma.file.update).toHaveBeenCalled();
    expect(job.updateProgress).toHaveBeenCalledWith(100);
    expect(result).toEqual({
      title: 'test',
      filename: 'test.md',
      target: 'repo',
      summary: 'notes',
    });
  });

  it('should process video and push to S3', async () => {
    (youtubeService.extractText as jest.Mock).mockResolvedValue('transcript');
    (contentService.processContent as jest.Mock).mockResolvedValue('notes');
    (youtubeService.getVideoMetadata as jest.Mock).mockResolvedValue({
      title: 'Video Title',
      channelName: 'Channel',
      channelUrl: 'url',
      thumbnail: 'thumb',
    });
    (settingsService.getSettings as jest.Mock).mockResolvedValue({
      id: 1,
      s3Integration: {
        bucket: 'b',
        region: 'r',
        accessKeyId: 'a',
        secretAccessKey: 's',
      },
      llmApiKeys: [{ provider: 'GEMINI', encryptedApiKey: 'key' }],
    });

    const mockPush = jest.fn().mockResolvedValue(true);
    (S3StorageAdapter as jest.Mock).mockImplementation(() => ({
      pushToRepository: mockPush,
    }));

    const job = createMockJob({
      youtubeLink: 'https://youtube.com/watch?v=12345678901',
      email: 'test@test.com',
      userId: 1,
      fileId: 1,
      filename: 'test.md',
      storageProvider: 'S3',
    });

    const result = await processVideoJob(job);

    expect(mockPush).toHaveBeenCalledWith('b', 'test.md', 'notes');
    expect(prisma.file.update).toHaveBeenCalled();
    expect(result.target).toBe('b');
  });
});
