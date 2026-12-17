"use client";

import React, { useEffect } from "react";
import toast from "react-hot-toast";
import { Save, Loader2, CheckCircle2 } from "lucide-react";
import { useSettings } from "./hooks/useSettings";
import { StorageProviderSelector } from "./components/StorageProviderSelector";
import { GitHubSettings } from "./components/GitHubSettings";
import { S3Settings } from "./components/S3Settings";
import { LlmSettings } from "./components/LlmSettings";
import { MarkdownEditor } from "@/src/components/ui/MarkdownEditor";
import { ModelUsageCard } from "./components/ModelUsageCard";

export const SettingsForm: React.FC = () => {
  const { formData, secretStatus, modelUsage, updateField, saveSettings, removeSecret, isSaving, saveSuccess } =
    useSettings();

  return (
    <form onSubmit={saveSettings} className="flex flex-col gap-8">
      <section className="flex flex-col gap-6">
        <StorageProviderSelector
          value={formData.storageProvider}
          onChange={(val) => updateField("storageProvider", val)}
        />
        <div className="pb-6 border-b border-hairline/70">
          <h2 className="text-sm font-semibold text-ink mb-4">
            GitHub (Vault)
          </h2>
          <GitHubSettings
            obsidianRepo={formData.obsidianRepo}
            githubToken={formData.githubToken}
            tokenIsSet={secretStatus.githubToken.isSet}
            tokenLast4={secretStatus.githubToken.last4}
            onRepoChange={(val) => updateField("obsidianRepo", val)}
            onTokenChange={(val) => updateField("githubToken", val)}
            onRemoveToken={() => removeSecret("githubToken")}
            onSubmit={saveSettings}
          />
        </div>

        <div className="pb-6 border-b border-hairline/70">
          <h2 className="text-sm font-semibold text-ink mb-4">AWS S3</h2>
          <S3Settings
            bucket={formData.s3Bucket}
            region={formData.s3Region}
            accessKeyId={formData.s3AccessKeyId}
            secretAccessKey={formData.s3SecretAccessKey}
            accessKeyIsSet={secretStatus.s3AccessKeyId.isSet}
            accessKeyLast4={secretStatus.s3AccessKeyId.last4}
            secretKeyIsSet={secretStatus.s3SecretAccessKey.isSet}
            secretKeyLast4={secretStatus.s3SecretAccessKey.last4}
            onBucketChange={(val) => updateField("s3Bucket", val)}
            onRegionChange={(val) => updateField("s3Region", val)}
            onAccessKeyChange={(val) => updateField("s3AccessKeyId", val)}
            onSecretKeyChange={(val) => updateField("s3SecretAccessKey", val)}
            onRemoveAccessKey={() => removeSecret("s3AccessKeyId")}
            onRemoveSecretKey={() => removeSecret("s3SecretAccessKey")}
          />
        </div>

        <div className="pb-6 border-b border-hairline/70">
          <h2 className="text-sm font-semibold text-ink mb-4">AI Model &amp; API Key</h2>
          <LlmSettings
            provider={formData.llmProvider}
            model={formData.llmModel}
            apiKey={formData.llmApiKey}
            apiKeyIsSet={secretStatus.llmApiKey.isSet}
            apiKeyLast4={secretStatus.llmApiKey.last4}
            onProviderChange={(val) => updateField("llmProvider", val)}
            onModelChange={(val) => updateField("llmModel", val)}
            onApiKeyChange={(val) => updateField("llmApiKey", val)}
            onRemoveApiKey={() => removeSecret("llmApiKey")}
          />
        </div>

        <div className="pb-6 border-b border-hairline/70">
          <h2 className="text-sm font-semibold text-ink mb-2">Custom Prompt</h2>
          <p className="text-xs text-ink-muted mb-4">
            Add custom instructions in Markdown to tailor how your notes are processed.
          </p>
          <MarkdownEditor
            value={formData.customPrompt}
            onChange={(val) => updateField("customPrompt", val)}
            height={220}
            maxHeight={360}
          />
        </div>
      </section>

      <div className="pt-5 flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className={`flex items-center justify-center gap-2 text-sm font-medium rounded-lg px-4 py-2 cursor-pointer transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed ${
            saveSuccess
              ? "bg-semantic-success text-on-primary"
              : "bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary"
          }`}
        >
          {isSaving ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : saveSuccess ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          <span>
            {isSaving ? "Saving..." : saveSuccess ? "Saved" : "Save Changes"}
          </span>
        </button>
      </div>
      <ModelUsageCard usage={modelUsage} />
    </form>
  );
};
