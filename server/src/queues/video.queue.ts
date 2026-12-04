import { Queue } from 'bullmq';
import { getRedisConnection } from '../config/redis';

export const VIDEO_QUEUE_NAME = 'video-processing';

export interface VideoProcessingJobData {
  fileId: number;
  filename: string;
  youtubeLink: string;
  email: string;
  userId: number;
  storageProvider: 'GITHUB' | 'S3';
}

export interface VideoProcessingJobResult {
  title: string;
  filename: string;
  target: string;
  summary: string;
}

export const videoQueue = new Queue<VideoProcessingJobData, VideoProcessingJobResult>(
  VIDEO_QUEUE_NAME,
  {
    connection: getRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: {
        count: 100,
      },
      removeOnFail: {
        count: 50,
      },
    },
  }
);
