export type LLMProvider = 'GEMINI';

export const LLM_MODELS: Record<LLMProvider, readonly string[]> = {
  GEMINI: [
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
  ],
};

export const DEFAULT_LLM_PROVIDER: LLMProvider = 'GEMINI';
export const DEFAULT_LLM_MODEL = 'gemini-2.5-flash-lite';

export function isSupportedProvider(provider: string): provider is LLMProvider {
  return Object.prototype.hasOwnProperty.call(LLM_MODELS, provider);
}

export function isSupportedModel(provider: LLMProvider, model: string): boolean {
  return LLM_MODELS[provider].includes(model);
}
