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
import { createStorageAdapter } from '../services/storage/storage.factory';
import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';
import {
  DEFAULT_LLM_MODEL,
  DEFAULT_LLM_PROVIDER,
  isSupportedProvider,
} from '../constants/llm';

export async function processVideoJob(
  job: Job<VideoProcessingJobData, VideoProcessingJobResult>
): Promise<VideoProcessingJobResult> {
  const { fileId, filename, youtubeLink, email, storageProvider } = job.data;
  logger.info({ jobId: job.id, fileId, email, storageProvider }, 'Starting video processing job');

  await job.updateProgress(10);
  const transcriptText = await youtubeService.extractText(youtubeLink);
  if (!transcriptText || transcriptText.trim().length === 0) {
    throw new Error(
      'Could not extract transcript. Please verify captions are enabled on the video.'
    );
  }

  await job.updateProgress(40);
  const userSettings = await settingsService.getSettings(email);
  if (!userSettings) {
    throw new Error('User settings not found.');
  }

  const activeProviderRaw = userSettings.settings?.llmProvider || DEFAULT_LLM_PROVIDER;
  const activeProvider = isSupportedProvider(activeProviderRaw)
    ? activeProviderRaw
    : DEFAULT_LLM_PROVIDER;
  const activeModel = userSettings.settings?.llmModel || DEFAULT_LLM_MODEL;
  const activeLlmKey = userSettings.llmApiKeys?.find(
    (k) => k.provider === activeProvider
  )?.encryptedApiKey;

  if (!activeLlmKey) {
    throw new Error(`API key for ${activeProvider} is not configured in settings.`);
  }

  const structuredNotes = await contentService.processContent(
    transcriptText,
    userSettings.settings?.customPrompt,
    {
      provider: activeProvider,
      apiKey: activeLlmKey,
      model: activeModel,
      userId: userSettings.id,
    }
  );

  await job.updateProgress(70);

  const { adapter: storageAdapter, target } = createStorageAdapter(
    userSettings,
    storageProvider
  );

  await storageAdapter.pushToRepository(target, filename, structuredNotes);

  await job.updateProgress(95);
  await prisma.file.update({
    where: { id: fileId },
    data: { status: 'DONE' },
  });

  await job.updateProgress(100);
  logger.info({ jobId: job.id, fileId, filename, target }, 'Video processing job completed');
  return {
    title: filename.replace(/\.md$/, ''),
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
    logger.info({ jobId: job.id }, 'VideoWorker job completed');
  });

  worker.on('failed', async (job, err) => {
    logger.error({ jobId: job?.id, err }, 'VideoWorker job failed');
    const maxAttempts = job?.opts?.attempts ?? 1;
    if (job && job.attemptsMade >= maxAttempts) {
      await prisma.file
        .update({
          where: { id: job.data.fileId },
          data: {
            status: 'FAILED',
            errorMessage: err instanceof Error ? err.message : String(err),
          },
        })
        .catch(() => {});
    }
  });

  return worker;
}
