import dotenv from 'dotenv';
dotenv.config();

import { createVideoWorker } from './workers/video.worker';

const worker = createVideoWorker();
console.log('[VideoWorker] Listening for video-processing jobs...');

async function shutdown(signal: string) {
  console.log(`[VideoWorker] Received ${signal}, shutting down gracefully...`);
  await worker.close();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
