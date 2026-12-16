import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import Redis from 'ioredis';
import { getRedisConnection } from '../config/redis';
import { EnvVar, getEnv } from '../constants/env';

const redisUrl = getEnv(EnvVar.REDIS_URL);
const redisClient = redisUrl
  ? new Redis(redisUrl)
  : new Redis(getRedisConnection() as any);

const createRedisStore = (prefix: string) =>
  new RedisStore({
    prefix,
    sendCommand: (...args: string[]) => (redisClient as any).call(...args),
  });

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: createRedisStore('rl:api:'),
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: createRedisStore('rl:auth:'),
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
  },
});

export const youtubeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  store: createRedisStore('rl:youtube:'),
  message: {
    success: false,
    message: 'Too many video processing requests, please try again later.',
  },
});
