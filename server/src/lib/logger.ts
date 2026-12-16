import pino from 'pino';
import { EnvVar, getEnv } from '../constants/env';

const isProduction = getEnv(EnvVar.NODE_ENV) === 'production';

export const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      '*.llmApiKey',
      '*.githubToken',
      '*.s3SecretAccessKey',
      '*.password',
      '*.apiKey',
    ],
    censor: '[REDACTED]',
  },
  ...(isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }),
});
