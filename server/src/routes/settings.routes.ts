import { Router } from 'express';
import { settingsController } from '../controllers/settings.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { doubleCsrfProtection } from '../middlewares/csrf.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateSettingsSchema } from '../validators/settings.validator';

const router = Router();

router.get('/', authenticateToken, settingsController.getSettings);
router.patch(
  '/',
  authenticateToken,
  doubleCsrfProtection,
  validate(updateSettingsSchema),
  settingsController.updateSettings
);

export default router;
