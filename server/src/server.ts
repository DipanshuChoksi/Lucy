import app from './app';
import { EnvVar, getEnv, validateEnv } from './constants/env';
import { logger } from './lib/logger';

validateEnv();
const PORT = parseInt(getEnv(EnvVar.PORT, '5000')) || 5000;

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Developer Assistant Backend running');
});
