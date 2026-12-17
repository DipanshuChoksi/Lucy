"use client";

import React from "react";
import { LLMProvider } from "../types";

const LLM_PROVIDER_OPTIONS: { value: LLMProvider; label: string; models: string[] }[] = [
  {
    value: "GEMINI",
    label: "Google Gemini",
    models: ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-2.5-pro"],
  },
];

interface LlmSettingsProps {
  provider: LLMProvider;
  model: string;
  apiKey: string;
  apiKeyIsSet?: boolean;
  apiKeyLast4?: string | null;
  onProviderChange: (val: LLMProvider) => void;
  onModelChange: (val: string) => void;
  onApiKeyChange: (val: string) => void;
  onRemoveApiKey?: () => void;
}

export const LlmSettings: React.FC<LlmSettingsProps> = ({
  provider,
  model,
  apiKey,
  apiKeyIsSet,
  apiKeyLast4,
  onProviderChange,
  onModelChange,
  onApiKeyChange,
  onRemoveApiKey,
}) => {
  const activeProvider =
    LLM_PROVIDER_OPTIONS.find((p) => p.value === provider) || LLM_PROVIDER_OPTIONS[0];

  const handleProviderChange = (newProvider: LLMProvider) => {
    onProviderChange(newProvider);
    const nextProviderConfig = LLM_PROVIDER_OPTIONS.find((p) => p.value === newProvider);
    if (nextProviderConfig && !nextProviderConfig.models.includes(model)) {
      onModelChange(nextProviderConfig.models[0]);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="llm-provider" className="text-xs font-medium text-ink-muted">
          AI Provider
        </label>
        <select
          id="llm-provider"
          value={provider}
          onChange={(e) => handleProviderChange(e.target.value as LLMProvider)}
          className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          {LLM_PROVIDER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="llm-model" className="text-xs font-medium text-ink-muted">
          Model
        </label>
        <select
          id="llm-model"
          value={model}
          onChange={(e) => onModelChange(e.target.value)}
          className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          {activeProvider.models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <div className="flex items-center justify-between">
          <label htmlFor="llm-api-key" className="text-xs font-medium text-ink-muted">
            API Key ({activeProvider.label})
          </label>
          {apiKeyIsSet && onRemoveApiKey && (
            <button
              type="button"
              onClick={onRemoveApiKey}
              className="text-xs text-semantic-danger hover:underline cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
        <input
          id="llm-api-key"
          type="password"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder={
            apiKeyIsSet
              ? apiKeyLast4
                ? `Saved (••••${apiKeyLast4}). Enter a new key to replace`
                : 'Saved. Enter a new key to replace'
              : 'Enter your API key...'
          }
          autoComplete="off"
          className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>
    </div>
  );
};
