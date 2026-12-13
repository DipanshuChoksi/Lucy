import app from './app';
import { EnvVar, validateEnv } from './constants/env';

validateEnv();
const PORT = EnvVar.PORT || '5000';

app.listen(PORT, () => {
  console.log(`Developer Assistant Backend running on port ${PORT}`);
});
