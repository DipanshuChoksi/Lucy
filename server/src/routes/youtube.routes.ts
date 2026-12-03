import { Router } from 'express';
import { youtubeController } from '../controllers/youtube.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { processVideoSchema } from '../validators/youtube.validator';

const router = Router();

router.post(
  '/process',
  authenticateToken,
  validate(processVideoSchema),
  youtubeController.processVideo
);
router.get('/jobs/:jobId', authenticateToken, youtubeController.getJobStatus);

export default router;
