import dotenv from 'dotenv';
dotenv.config();

import { createVideoWorker } from './workers/video.worker';
import { logger } from './lib/logger';

const worker = createVideoWorker();
logger.info('VideoWorker listening for video-processing jobs...');

async function shutdown(signal: string) {
  logger.info({ signal }, 'VideoWorker received shutdown signal, shutting down gracefully...');
  await worker.close();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
