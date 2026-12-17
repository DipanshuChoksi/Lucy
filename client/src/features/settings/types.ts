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

export interface SecretStatus {
  isSet: boolean;
  last4: string | null;
}

export type SecretFieldKey = 'githubToken' | 's3AccessKeyId' | 's3SecretAccessKey' | 'llmApiKey';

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

