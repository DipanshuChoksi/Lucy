export type StorageProvider = 'GITHUB' | 'S3';
export type LLMProvider = 'GEMINI';

export interface ModelUsageItem {
  id: number;
  modelName: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  updatedAt: string;
}

export interface SettingsFormData {
  storageProvider: StorageProvider;
  customPrompt: string;
  obsidianRepo: string;
  githubToken: string;
  s3Bucket: string;
  s3Region: string;
  s3AccessKeyId: string;
  s3SecretAccessKey: string;
  llmProvider: LLMProvider;
  llmModel: string;
  llmApiKey: string;
}

