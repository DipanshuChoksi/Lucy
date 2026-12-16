import { ILLMService } from './llm.interface';
import { GeminiLLMService } from './llm.service';
import { LLMProvider } from '../constants/llm';

export class LLMFactory {
  public static createService(
    provider: LLMProvider,
    apiKey: string,
    model: string,
    userId?: number
  ): ILLMService {
    switch (provider) {
      case 'GEMINI':
        return new GeminiLLMService(apiKey, model, userId);
      default:
        throw new Error(`Unsupported LLM provider: ${provider}`);
    }
  }
}
