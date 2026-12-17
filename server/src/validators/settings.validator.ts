import { z } from 'zod';

export const updateSettingsSchema = z.object({
  storageProvider: z.enum(['GITHUB', 'S3']).optional(),
  obsidianRepo: z.string().trim().optional(),
  githubToken: z.string().trim().nullable().optional(),
  s3Bucket: z.string().trim().optional(),
  s3Region: z.string().trim().optional(),
  s3AccessKeyId: z.string().trim().nullable().optional(),
  s3SecretAccessKey: z.string().trim().nullable().optional(),
  customPrompt: z.string().trim().optional(),
  llmProvider: z.enum(['GEMINI']).optional(),
  llmModel: z.string().trim().optional(),
  llmApiKey: z.string().trim().nullable().optional(),
});
