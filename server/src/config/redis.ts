import { ConnectionOptions } from 'bullmq';
import { EnvVar, getEnv } from '../constants/env';

export function getRedisConnection(): ConnectionOptions {
  const redisUrl = getEnv(EnvVar.REDIS_URL);
  if (redisUrl) {
    return {
      url: redisUrl,
      maxRetriesPerRequest: null,
    };
  }

  return {
    host: getEnv(EnvVar.REDIS_HOST, '127.0.0.1'),
    port: Number(getEnv(EnvVar.REDIS_PORT, '6379')),
    password: getEnv(EnvVar.REDIS_PASSWORD) || undefined,
    maxRetriesPerRequest: null,
  };
}
