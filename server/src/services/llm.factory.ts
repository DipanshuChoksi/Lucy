import { ILLMService } from './llm.interface';
import { GeminiLLMService } from './llm.service';
import { LocalLLMService } from './local-llm.service';
import { EnvVar, getEnv } from '../constants/env';

export class LLMFactory {
  private static instance: ILLMService;

  public static getService(): ILLMService {
    if (!this.instance) {
      const provider = getEnv(EnvVar.LLM_PROVIDER, 'gemini')?.toLowerCase() || 'gemini';
      
      if (provider === 'local') {
        console.log('Initializing Local LLM Service...');
        this.instance = new LocalLLMService();
      } else {
        console.log('Initializing Gemini LLM Service...');
        this.instance = new GeminiLLMService();
      }
    }
    return this.instance;
  }
}

export const llmServer = LLMFactory.getService();
