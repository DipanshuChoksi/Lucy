'use client';

import React from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import { useSettings } from './hooks/useSettings';
import { StorageProviderSelector } from './components/StorageProviderSelector';
import { GitHubSettings } from './components/GitHubSettings';
import { S3Settings } from './components/S3Settings';

export const SettingsForm: React.FC = () => {
  const {
    formData,
    updateField,
    saveSettings,
    isSaving,
    saveSuccess,
    errorMessage,
    successMessage,
  } = useSettings();

  return (
    <div className="flex flex-col gap-6">
      <StorageProviderSelector
        value={formData.storageProvider}
        onChange={(val) => updateField('storageProvider', val)}
      />

      <div className="pt-2 border-t border-hairline">
        {formData.storageProvider === 'GITHUB' && (
          <GitHubSettings
            obsidianRepo={formData.obsidianRepo}
            githubToken={formData.githubToken}
            onRepoChange={(val) => updateField('obsidianRepo', val)}
            onTokenChange={(val) => updateField('githubToken', val)}
            onSubmit={saveSettings}
          />
        )}

        {formData.storageProvider === 'S3' && (
          <S3Settings
            bucket={formData.s3Bucket}
            region={formData.s3Region}
            accessKeyId={formData.s3AccessKeyId}
            secretAccessKey={formData.s3SecretAccessKey}
            onBucketChange={(val) => updateField('s3Bucket', val)}
            onRegionChange={(val) => updateField('s3Region', val)}
            onAccessKeyChange={(val) => updateField('s3AccessKeyId', val)}
            onSecretKeyChange={(val) => updateField('s3SecretAccessKey', val)}
          />
        )}
      </div>

      {errorMessage && (
        <p className="text-caption text-red-400 mt-1" role="alert">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="text-caption text-semantic-success mt-1" role="status">
          {successMessage}
        </p>
      )}

      <div className="pt-5 border-t border-hairline/70 flex justify-end">
        <button
          type="button"
          disabled={isSaving}
          onClick={saveSettings as any}
          className={`flex items-center justify-center gap-2 text-sm font-medium rounded-lg px-4 py-2 cursor-pointer transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed ${
            saveSuccess
              ? 'bg-semantic-success text-on-primary'
              : 'bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary'
          }`}
        >
          {isSaving ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : saveSuccess ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
};
