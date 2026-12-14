export enum EnvVar {
  NODE_ENV = 'NODE_ENV',
  PORT = 'PORT',
  DATABASE_URL = 'DATABASE_URL',
  JWT_SECRET_KEY = 'JWT_SECRET_KEY',
  CSRF_SECRET = 'CSRF_SECRET',
  ENCRYPTION_KEY = 'ENCRYPTION_KEY',
  FRONTEND_URL = 'FRONTEND_URL',
  GOOGLE_CLIENT_ID = 'GOOGLE_CLIENT_ID',
  GOOGLE_CLIENT_SECRET = 'GOOGLE_CLIENT_SECRET',
  REDIS_URL = 'REDIS_URL',
  REDIS_HOST = 'REDIS_HOST',
  REDIS_PORT = 'REDIS_PORT',
  REDIS_PASSWORD = 'REDIS_PASSWORD',
  SMTP_HOST = 'SMTP_HOST',
  SMTP_PORT = 'SMTP_PORT',
  SMTP_USER = 'SMTP_USER',
  SMTP_PASS = 'SMTP_PASS',
  SMTP_FROM = 'SMTP_FROM',
  GEMINI_API_KEY = 'GEMINI_API_KEY',
  LLM_PROVIDER = 'LLM_PROVIDER',
  LOCAL_LLM_MODEL = 'LOCAL_LLM_MODEL',
  LOCAL_LLM_ENDPOINT = 'LOCAL_LLM_ENDPOINT',
  WORKER_CONCURRENCY = 'WORKER_CONCURRENCY',
}

const DEFAULT_REQUIRED_ENV_VARS: EnvVar[] = [
  EnvVar.DATABASE_URL,
  EnvVar.JWT_SECRET_KEY,
];

/**
 * Verifies that all required environment variables are set.
 * Throws an error listing any missing variables.
 */
export function validateEnv(requiredVars: EnvVar[] = DEFAULT_REQUIRED_ENV_VARS): void {
  const missing = requiredVars.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export function getEnv(key: EnvVar, defaultValue?: string): string {
  return process.env[key] ?? defaultValue ?? '';
}
