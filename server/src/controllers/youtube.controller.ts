import { Request, Response } from 'express';
import { settingsService } from '../services/settings.service';
import { youtubeService } from '../services/youtube.service';
import { prisma } from '../lib/prisma';
import { videoQueue } from '../queues/video.queue';
import { asyncHandler } from '../utils/async-handler.util';
import { sendSuccess } from '../utils/response.util';
import { AppError } from '../errors/app-error';

export class YouTubeController {
  processVideo = asyncHandler(async (req: Request, res: Response) => {
    const { youtubeLink, storageProvider } = req.body;
    const email = (req as any).user?.email;

    if (!email) {
      throw new AppError('Unauthorized', 401);
    }

    const userSettings = await settingsService.getSettings(email);
    if (!userSettings) {
      throw new AppError('User settings not found.', 400);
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
        throw new AppError('S3 storage is not fully configured in settings.', 400);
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

    const metadata = await youtubeService.getVideoMetadata(youtubeLink);
    const title = metadata.title;
    const filename = `${title}.json`;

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
      202
    );
  });

  getJobStatus = asyncHandler(async (req: Request, res: Response) => {
    const { jobId } = req.params;
    if (!jobId) {
      throw new AppError('jobId is required', 400);
    }

    const job = await videoQueue.getJob(jobId);
    if (!job) {
      throw new AppError('Job not found', 404);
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
