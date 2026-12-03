import { Router } from 'express';
import { youtubeController } from '../controllers/youtube.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/process', authenticateToken, youtubeController.processVideo);
router.get('/jobs/:jobId', authenticateToken, youtubeController.getJobStatus);

export default router;
