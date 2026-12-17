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

function formatSecret(value: string | null | undefined): { isSet: boolean; last4: string | null } {
  if (!value) {
    return { isSet: false, last4: null };
  }
  return { isSet: true, last4: value.slice(-4) };
}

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
      githubToken: formatSecret(user.githubIntegration?.encryptedToken),
      obsidianRepo: user.githubIntegration?.repoName,
      techStack: user.settings?.techStack,
      customPrompt: user.settings?.customPrompt || '',
      storageProvider: user.settings?.storageProvider,
      s3Bucket: user.s3Integration?.bucket,
      s3Region: user.s3Integration?.region,
      s3AccessKeyId: formatSecret(user.s3Integration?.accessKeyId),
      s3SecretAccessKey: formatSecret(user.s3Integration?.secretAccessKey),
      llmProvider: activeProvider,
      llmModel: user.settings?.llmModel || DEFAULT_LLM_MODEL,
      llmApiKey: formatSecret(activeLlmKey),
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
    const resolveSecret = (incoming: string | null | undefined, existing: string | null | undefined) => {
      if (incoming === null) return formatSecret(null);
      if (incoming) return formatSecret(incoming);
      return formatSecret(existing);
    };

    const existingLlmKey = user.llmApiKeys?.find((k) => k.provider === activeProvider)?.encryptedApiKey;

    return sendSuccess(
      res,
      {
        id: user.id,
        email: user.email,
        githubToken: resolveSecret(githubToken, user.githubIntegration?.encryptedToken),
        obsidianRepo: user.githubIntegration?.repoName,
        techStack: user.settings?.techStack,
        customPrompt: user.settings?.customPrompt || '',
        storageProvider: user.settings?.storageProvider,
        s3Bucket: user.s3Integration?.bucket,
        s3Region: user.s3Integration?.region,
        s3AccessKeyId: resolveSecret(s3AccessKeyId, user.s3Integration?.accessKeyId),
        s3SecretAccessKey: resolveSecret(s3SecretAccessKey, user.s3Integration?.secretAccessKey),
        llmProvider: activeProvider,
        llmModel: user.settings?.llmModel || DEFAULT_LLM_MODEL,
        llmApiKey: resolveSecret(llmApiKey, existingLlmKey),
      },
      'Settings updated successfully.'
    );
  });
}

export const settingsController = new SettingsController();
