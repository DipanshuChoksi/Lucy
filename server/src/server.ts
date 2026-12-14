import app from './app';
import { EnvVar, getEnv, validateEnv } from './constants/env';

validateEnv();
const PORT = parseInt(getEnv(EnvVar.PORT, '5000')) || 5000;

app.listen(PORT, () => {
  console.log(`Developer Assistant Backend running on port ${PORT}`);
});
