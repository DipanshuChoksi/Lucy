import { ConnectionOptions } from 'bullmq';
import { EnvVar } from '../constants/env';

export function getRedisConnection(): ConnectionOptions {
  const redisUrl = EnvVar.REDIS_URL;
  if (redisUrl) {
    return {
      url: redisUrl,
      maxRetriesPerRequest: null,
    };
  }

  return {
    host: EnvVar.REDIS_HOST || '127.0.0.1',
    port: Number(EnvVar.REDIS_PORT || '6379'),
    password: EnvVar.REDIS_PASSWORD,
    maxRetriesPerRequest: null,
  };
}
