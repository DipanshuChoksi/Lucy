import { Request, Response } from 'express';
import { settingsService } from '../services/settings.service';
import { usageService } from '../services/usage.service';
import { asyncHandler } from '../utils/async-handler.util';
import { sendSuccess } from '../utils/response.util';
import { AppError } from '../errors/app-error';
import { HttpStatus } from '../constants/http-status';
import {
  DEFAULT_LLM_MODEL,
  DEFAULT_LLM_PROVIDER,
  isSupportedModel,
  isSupportedProvider,
} from '../constants/llm';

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

    const activeProvider = user.settings?.llmProvider || DEFAULT_LLM_PROVIDER;
    const activeLlmKey = user.llmApiKeys?.find((k) => k.provider === activeProvider)?.encryptedApiKey || null;

    const modelUsage = await usageService.getUserUsage(user.id);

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
      llmProvider: activeProvider,
      llmModel: user.settings?.llmModel || DEFAULT_LLM_MODEL,
      llmApiKey: activeLlmKey,
      modelUsage,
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
      llmProvider,
      llmModel,
      llmApiKey,
    } = req.body;

    if (llmProvider !== undefined) {
      if (!isSupportedProvider(llmProvider)) {
        throw new AppError(`Unsupported LLM provider: ${llmProvider}`, HttpStatus.BAD_REQUEST);
      }
      if (llmModel !== undefined && !isSupportedModel(llmProvider, llmModel)) {
        throw new AppError(`Unsupported model ${llmModel} for provider ${llmProvider}`, HttpStatus.BAD_REQUEST);
      }
    }

    const user = await settingsService.updateSettings(email, {
      githubToken,
      obsidianRepo,
      storageProvider,
      customPrompt,
      s3Bucket,
      s3Region,
      s3AccessKeyId,
      s3SecretAccessKey,
      llmProvider,
      llmModel,
      llmApiKey,
    });

    const activeProvider = user.settings?.llmProvider || DEFAULT_LLM_PROVIDER;
    const activeLlmKey = llmApiKey !== undefined
      ? (llmApiKey || null)
      : (user.llmApiKeys?.find((k) => k.provider === activeProvider)?.encryptedApiKey || null);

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
        llmProvider: activeProvider,
        llmModel: user.settings?.llmModel || DEFAULT_LLM_MODEL,
        llmApiKey: activeLlmKey,
      },
      'Settings updated successfully.'
    );
  });
}

export const settingsController = new SettingsController();
