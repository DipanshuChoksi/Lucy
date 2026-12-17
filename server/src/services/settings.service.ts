import { prisma } from '../lib/prisma';
import { encrypt, decrypt } from '../utils/encryption.util';
import { DEFAULT_LLM_MODEL, DEFAULT_LLM_PROVIDER } from '../constants/llm';

export interface UpdateSettingsDto {
  githubToken?: string | null;
  obsidianRepo?: string;
  techStack?: string;
  storageProvider?: string;
  customPrompt?: string;
  s3Bucket?: string;
  s3Region?: string;
  s3AccessKeyId?: string | null;
  s3SecretAccessKey?: string | null;
  llmProvider?: string;
  llmModel?: string;
  llmApiKey?: string | null;
}

export class SettingsService {
  async getSettings(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        settings: true,
        githubIntegration: true,
        s3Integration: true,
        llmApiKeys: true,
      },
    });
    if (user) {
      if (user.githubIntegration?.encryptedToken) user.githubIntegration.encryptedToken = decrypt(user.githubIntegration.encryptedToken);
      if (user.s3Integration?.accessKeyId) user.s3Integration.accessKeyId = decrypt(user.s3Integration.accessKeyId);
      if (user.s3Integration?.secretAccessKey) user.s3Integration.secretAccessKey = decrypt(user.s3Integration.secretAccessKey);
      if (user.llmApiKeys) {
        user.llmApiKeys = user.llmApiKeys.map((k) => ({
          ...k,
          encryptedApiKey: decrypt(k.encryptedApiKey),
        }));
      }
    }
    return user;
  }

  async updateSettings(email: string, data: UpdateSettingsDto) {
    const githubToken = data.githubToken ? encrypt(data.githubToken) : undefined;
    const s3AccessKeyId = data.s3AccessKeyId ? encrypt(data.s3AccessKeyId) : undefined;
    const s3SecretAccessKey = data.s3SecretAccessKey ? encrypt(data.s3SecretAccessKey) : undefined;
    const llmProvider = data.llmProvider || DEFAULT_LLM_PROVIDER;
    const llmModel = data.llmModel || DEFAULT_LLM_MODEL;

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        settings: {
          upsert: {
            create: {
              techStack: data.techStack || undefined,
              storageProvider: data.storageProvider || "GITHUB",
              customPrompt: data.customPrompt || undefined,
              llmProvider,
              llmModel,
            },
            update: {
              techStack: data.techStack === '' ? null : data.techStack,
              storageProvider: data.storageProvider === '' ? undefined : data.storageProvider,
              customPrompt: data.customPrompt === '' ? null : data.customPrompt,
              llmProvider: data.llmProvider ? data.llmProvider : undefined,
              llmModel: data.llmModel ? data.llmModel : undefined,
            }
          }
        },
        githubIntegration: {
          upsert: {
            create: {
              encryptedToken: githubToken,
              repoName: data.obsidianRepo || undefined,
            },
            update: {
              encryptedToken: data.githubToken === null ? null : githubToken,
              repoName: data.obsidianRepo === '' ? null : data.obsidianRepo,
            }
          }
        },
        s3Integration: {
          upsert: {
            create: {
              bucket: data.s3Bucket || undefined,
              region: data.s3Region || undefined,
              accessKeyId: s3AccessKeyId,
              secretAccessKey: s3SecretAccessKey,
            },
            update: {
              bucket: data.s3Bucket === '' ? null : data.s3Bucket,
              region: data.s3Region === '' ? null : data.s3Region,
              accessKeyId: data.s3AccessKeyId === null ? null : s3AccessKeyId,
              secretAccessKey: data.s3SecretAccessKey === null ? null : s3SecretAccessKey,
            }
          }
        }
      },
      create: {
        email,
        settings: {
          create: {
            techStack: data.techStack || undefined,
            storageProvider: data.storageProvider || "GITHUB",
            customPrompt: data.customPrompt || undefined,
            llmProvider,
            llmModel,
          }
        },
        githubIntegration: {
          create: {
            encryptedToken: githubToken,
            repoName: data.obsidianRepo || undefined,
          }
        },
        s3Integration: {
          create: {
            bucket: data.s3Bucket || undefined,
            region: data.s3Region || undefined,
            accessKeyId: s3AccessKeyId,
            secretAccessKey: s3SecretAccessKey,
          }
        }
      },
      include: {
        settings: true,
        githubIntegration: true,
        s3Integration: true,
        llmApiKeys: true,
      }
    });

    if (data.llmApiKey !== undefined && data.llmApiKey !== '') {
      const targetProvider = data.llmProvider || user.settings?.llmProvider || DEFAULT_LLM_PROVIDER;
      if (data.llmApiKey === null) {
        await prisma.llmApiKey.deleteMany({
          where: { userId: user.id, provider: targetProvider },
        });
      } else {
        await prisma.llmApiKey.upsert({
          where: {
            userId_provider: {
              userId: user.id,
              provider: targetProvider,
            },
          },
          create: {
            userId: user.id,
            provider: targetProvider,
            encryptedApiKey: encrypt(data.llmApiKey),
          },
          update: {
            encryptedApiKey: encrypt(data.llmApiKey),
          },
        });
      }
    }

    return user;
  }
}

export const settingsService = new SettingsService();
