import { Job, Worker } from 'bullmq';
import { getRedisConnection } from '../config/redis';
import {
  VIDEO_QUEUE_NAME,
  VideoProcessingJobData,
  VideoProcessingJobResult,
} from '../queues/video.queue';
import { youtubeService } from '../services/youtube.service';
import { contentService } from '../services/content.service';
import { settingsService } from '../services/settings.service';
import { StorageAdapter } from '../services/storage/storage.adapter';
import { GitHubStorageAdapter } from '../services/storage/github.adapter';
import { S3StorageAdapter } from '../services/storage/s3.adapter';
import { prisma } from '../lib/prisma';

export async function processVideoJob(
  job: Job<VideoProcessingJobData, VideoProcessingJobResult>
): Promise<VideoProcessingJobResult> {
  const { youtubeLink, email, storageProvider } = job.data;

  await job.updateProgress(10);
  const transcriptText = await youtubeService.extractText(youtubeLink);
  if (!transcriptText || transcriptText.trim().length === 0) {
    throw new Error(
      'Could not extract transcript. Please verify captions are enabled on the video.'
    );
  }

  await job.updateProgress(35);
  const structuredNotes = await contentService.processContent(transcriptText);

  await job.updateProgress(65);
  const metadata = await youtubeService.getVideoMetadata(youtubeLink);
  const title = metadata.title;
  const filename = `${title}.json`;

  await job.updateProgress(80);
  const userSettings = await settingsService.getSettings(email);
  if (!userSettings) {
    throw new Error('User settings not found.');
  }

  let storageAdapter: StorageAdapter;
  let target: string;

  if (storageProvider === 'S3') {
    if (
      !userSettings.s3Integration?.bucket ||
      !userSettings.s3Integration?.region ||
      !userSettings.s3Integration?.accessKeyId ||
      !userSettings.s3Integration?.secretAccessKey
    ) {
      throw new Error('S3 storage is not fully configured in settings.');
    }
    storageAdapter = new S3StorageAdapter(
      userSettings.s3Integration.region,
      userSettings.s3Integration.accessKeyId,
      userSettings.s3Integration.secretAccessKey
    );
    target = userSettings.s3Integration.bucket;
  } else {
    if (
      !userSettings.githubIntegration?.repoName ||
      !userSettings.githubIntegration?.encryptedToken
    ) {
      throw new Error(
        'Obsidian GitHub repository or GitHub Token is not configured in settings.'
      );
    }
    storageAdapter = new GitHubStorageAdapter(
      userSettings.githubIntegration.encryptedToken
    );
    target = userSettings.githubIntegration.repoName;
  }

  await storageAdapter.pushToRepository(target, filename, structuredNotes);

  await job.updateProgress(95);
  await prisma.file.create({
    data: {
      userId: userSettings.id,
      title,
      storageType: storageProvider,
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

  await job.updateProgress(100);
  return {
    title,
    filename,
    target,
    summary: structuredNotes,
  };
}

export function createVideoWorker(): Worker<
  VideoProcessingJobData,
  VideoProcessingJobResult
> {
  const worker = new Worker<VideoProcessingJobData, VideoProcessingJobResult>(
    VIDEO_QUEUE_NAME,
    processVideoJob,
    {
      connection: getRedisConnection(),
      concurrency: Number(process.env.WORKER_CONCURRENCY) || 2,
    }
  );

  worker.on('completed', (job) => {
    console.log(`[VideoWorker] Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[VideoWorker] Job ${job?.id} failed:`, err.message);
  });

  return worker;
}
