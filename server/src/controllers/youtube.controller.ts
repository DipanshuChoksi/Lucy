import { Request, Response } from 'express';
import { settingsService } from '../services/settings.service';
import { youtubeService } from '../services/youtube.service';
import { prisma } from '../lib/prisma';
import { videoQueue } from '../queues/video.queue';
import { asyncHandler } from '../utils/async-handler.util';
import { sendSuccess } from '../utils/response.util';
import { AppError } from '../errors/app-error';
import { HttpStatus } from '../constants/http-status';
import { DEFAULT_LLM_PROVIDER } from '../constants/llm';

export class YouTubeController {
  processVideo = asyncHandler(async (req: Request, res: Response) => {
    const { youtubeLink, storageProvider } = req.body;
    const email = (req as any).user?.email;

    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const userSettings = await settingsService.getSettings(email);
    if (!userSettings) {
      throw new AppError('User settings not found.', HttpStatus.BAD_REQUEST);
    }

    const targetStorageProvider: 'GITHUB' | 'S3' =
      (storageProvider || userSettings.settings?.storageProvider || 'GITHUB') === 'S3'
        ? 'S3'
        : 'GITHUB';

    if (targetStorageProvider === 'S3') {
      if (
        !userSettings.s3Integration?.bucket ||
        !userSettings.s3Integration?.region ||
        !userSettings.s3Integration?.accessKeyId ||
        !userSettings.s3Integration?.secretAccessKey
      ) {
        throw new AppError('S3 storage is not fully configured in settings.', HttpStatus.BAD_REQUEST);
      }
    } else {
      if (
        !userSettings.githubIntegration?.repoName ||
        !userSettings.githubIntegration?.encryptedToken
      ) {
        throw new AppError(
          'Obsidian GitHub repository or GitHub Token is not configured in settings.',
          400
        );
      }
    }

    const activeProvider = userSettings.settings?.llmProvider || DEFAULT_LLM_PROVIDER;
    const activeLlmKey = userSettings.llmApiKeys?.find(
      (k) => k.provider === activeProvider
    )?.encryptedApiKey;

    if (!activeLlmKey) {
      throw new AppError(
        `API key for ${activeProvider} is not configured in settings.`,
        HttpStatus.BAD_REQUEST
      );
    }

    const existingFile = await prisma.file.findFirst({
      where: {
        userId: userSettings.id,
        status: 'PROCESSING',
        metadata: {
          youtubeLink,
        },
      },
    });

    if (existingFile) {
      throw new AppError(
        'This video is already being processed.',
        HttpStatus.CONFLICT
      );
    }

    const metadata = await youtubeService.getVideoMetadata(youtubeLink);
    const title = metadata.title;
    const filename = `${title}-${Date.now()}.md`;

    const createdFile = await prisma.file.create({
      data: {
        userId: userSettings.id,
        title,
        storageType: targetStorageProvider,
        status: 'PROCESSING',
        filename,
        metadata: {
          create: {
            channelName: metadata.channelName,
            channelUrl: metadata.channelUrl,
            thumbnail: metadata.thumbnail,
            youtubeLink,
          },
        },
      },
    });

    const job = await videoQueue.add('process-video', {
      fileId: createdFile.id,
      filename,
      youtubeLink,
      email,
      userId: userSettings.id,
      storageProvider: targetStorageProvider,
    });

    return sendSuccess(
      res,
      { jobId: job.id, fileId: createdFile.id, status: 'queued' },
      'Video processing started in the background.',
      HttpStatus.ACCEPTED
    );
  });

  getJobStatus = asyncHandler(async (req: Request, res: Response) => {
    const { jobId } = req.params;
    if (!jobId) {
      throw new AppError('jobId is required', HttpStatus.BAD_REQUEST);
    }

    const email = (req as any).user?.email;
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const job = await videoQueue.getJob(jobId);
    if (!job || job.data?.email !== email) {
      throw new AppError('Job not found', HttpStatus.NOT_FOUND);
    }

    const state = await job.getState();

    return sendSuccess(res, {
      jobId: job.id,
      state,
      progress: job.progress,
      result: state === 'completed' ? job.returnvalue : undefined,
      failedReason: state === 'failed' ? job.failedReason : undefined,
    });
  });
}

export const youtubeController = new YouTubeController();
