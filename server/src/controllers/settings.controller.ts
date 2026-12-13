import { Request, Response } from 'express';
import { settingsService } from '../services/settings.service';
import { asyncHandler } from '../utils/async-handler.util';
import { sendSuccess } from '../utils/response.util';
import { AppError } from '../errors/app-error';
import { HttpStatus } from '../constants/http-status';

export class SettingsController {
  getSettings = asyncHandler(async (req: Request, res: Response) => {
    const email = (req as any).user?.email;
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const user = await settingsService.getSettings(email);
    if (!user) {
      throw new AppError('User not found', HttpStatus.NOT_FOUND);
    }

    return sendSuccess(res, {
      id: user.id,
      email: user.email,
      githubToken: user.githubIntegration?.encryptedToken || null,
      obsidianRepo: user.githubIntegration?.repoName,
      techStack: user.settings?.techStack,
      customPrompt: user.settings?.customPrompt || '',
      storageProvider: user.settings?.storageProvider,
      s3Bucket: user.s3Integration?.bucket,
      s3Region: user.s3Integration?.region,
      s3AccessKeyId: user.s3Integration?.accessKeyId || null,
      s3SecretAccessKey: user.s3Integration?.secretAccessKey || null,
    });
  });

  updateSettings = asyncHandler(async (req: Request, res: Response) => {
    const email = (req as any).user?.email;
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const {
      githubToken,
      obsidianRepo,
      storageProvider,
      customPrompt,
      s3Bucket,
      s3Region,
      s3AccessKeyId,
      s3SecretAccessKey,
    } = req.body;

    const user = await settingsService.updateSettings(email, {
      githubToken,
      obsidianRepo,
      storageProvider,
      customPrompt,
      s3Bucket,
      s3Region,
      s3AccessKeyId,
      s3SecretAccessKey,
    });

    return sendSuccess(
      res,
      {
        id: user.id,
        email: user.email,
        githubToken: githubToken || user.githubIntegration?.encryptedToken || null,
        obsidianRepo: user.githubIntegration?.repoName,
        techStack: user.settings?.techStack,
        customPrompt: user.settings?.customPrompt || '',
        storageProvider: user.settings?.storageProvider,
        s3Bucket: user.s3Integration?.bucket,
        s3Region: user.s3Integration?.region,
        s3AccessKeyId: s3AccessKeyId || user.s3Integration?.accessKeyId || null,
        s3SecretAccessKey: s3SecretAccessKey || user.s3Integration?.secretAccessKey || null,
      },
      'Settings updated successfully.'
    );
  });
}

export const settingsController = new SettingsController();
