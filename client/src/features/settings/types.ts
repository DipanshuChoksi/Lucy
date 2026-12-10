export type StorageProvider = 'GITHUB' | 'S3';

export interface SettingsFormData {
  storageProvider: StorageProvider;
  customPrompt: string;
  obsidianRepo: string;
  githubToken: string;
  s3Bucket: string;
  s3Region: string;
  s3AccessKeyId: string;
  s3SecretAccessKey: string;
}

