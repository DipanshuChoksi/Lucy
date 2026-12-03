import { Request, Response } from 'express';
import { settingsService } from '../services/settings.service';
import { videoQueue } from '../queues/video.queue';

export class YouTubeController {
  async processVideo(req: Request, res: Response) {
    try {
      const { youtubeLink, storageProvider } = req.body;
      const email = (req as any).user?.email;

      if (!youtubeLink) {
        return res.status(400).json({ error: 'youtubeLink is required' });
      }

      if (!email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // 1. Fetch user settings to validate Storage config upfront
      const userSettings = await settingsService.getSettings(email);
      if (!userSettings) {
        return res.status(400).json({ error: 'User settings not found.' });
      }

      const targetStorageProvider: 'GITHUB' | 'S3' =
        (storageProvider || userSettings.settings?.storageProvider || 'GITHUB') === 'S3'
          ? 'S3'
          : 'GITHUB';

      if (targetStorageProvider === 'S3') {
        if (
          !userSettings.s3Integration?.bucket ||
          !userSettings.s3Integration?.region ||
          !userSettings.s3Integration?.accessKeyId ||
          !userSettings.s3Integration?.secretAccessKey
        ) {
          return res.status(400).json({
            error: 'S3 storage is not fully configured in settings.',
          });
        }
      } else {
        if (
          !userSettings.githubIntegration?.repoName ||
          !userSettings.githubIntegration?.encryptedToken
        ) {
          return res.status(400).json({
            error:
              'Obsidian GitHub repository or GitHub Token is not configured in settings.',
          });
        }
      }

      // 2. Enqueue background job
      const job = await videoQueue.add('process-video', {
        youtubeLink,
        email,
        userId: userSettings.id,
        storageProvider: targetStorageProvider,
      });

      return res.status(202).json({
        success: true,
        jobId: job.id,
        status: 'queued',
        message: 'Video processing started in the background.',
      });
    } catch (error: any) {
      console.error('Error in YouTubeController.processVideo:', error);
      return res.status(500).json({
        error:
          error.message || 'An error occurred while queuing the YouTube video.',
      });
    }
  }

  async getJobStatus(req: Request, res: Response) {
    try {
      const { jobId } = req.params;
      if (!jobId) {
        return res.status(400).json({ error: 'jobId is required' });
      }

      const job = await videoQueue.getJob(jobId);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }

      const state = await job.getState();

      return res.json({
        jobId: job.id,
        state,
        progress: job.progress,
        result: state === 'completed' ? job.returnvalue : undefined,
        failedReason: state === 'failed' ? job.failedReason : undefined,
      });
    } catch (error: any) {
      console.error('Error in YouTubeController.getJobStatus:', error);
      return res.status(500).json({
        error: error.message || 'An error occurred while fetching job status.',
      });
    }
  }
}

export const youtubeController = new YouTubeController();
