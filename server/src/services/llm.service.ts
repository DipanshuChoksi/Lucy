import { GoogleGenerativeAI, ChatSession } from '@google/generative-ai';
import { ILLMService, IChatSession, ILLMResponse, ILLMUsage } from './llm.interface';
import { usageService } from './usage.service';
import { logger } from '../lib/logger';

const GEMINI_MODEL_NAME = 'gemini-2.5-flash-lite';

function extractUsage(usageMetadata?: {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
}): ILLMUsage | undefined {
  if (!usageMetadata) return undefined;
  return {
    promptTokens: usageMetadata.promptTokenCount ?? 0,
    completionTokens: usageMetadata.candidatesTokenCount ?? 0,
    totalTokens: usageMetadata.totalTokenCount ?? 0,
  };
}

// Wrapper to make Gemini's ChatSession compatible with IChatSession
class GeminiChatSessionWrapper implements IChatSession {
  constructor(
    private session: ChatSession,
    private modelName: string,
    private userId?: number
  ) {}

  async sendMessage(message: string): Promise<ILLMResponse> {
    const result = await this.session.sendMessage(message);
    const usage = extractUsage(result.response.usageMetadata);
    if (this.userId && usage) {
      await usageService.recordUsage(this.userId, this.modelName, usage);
    }
    return {
      response: {
        text: () => result.response.text(),
        usage,
      },
    };
  }
}

export class GeminiLLMService implements ILLMService {
  private readonly genAI: GoogleGenerativeAI;
  private readonly model: string;
  private readonly userId?: number;

  /**
   * Initializes the Gemini API client.
   * @param apiKey The user-provided Gemini API key.
   * @param model The selected Gemini model name.
   * @param userId Optional user ID for recording token usage.
   */
  constructor(apiKey: string, model: string = 'gemini-2.5-flash-lite', userId?: number) {
    if (!apiKey || apiKey.trim().length === 0) {
      throw new Error('Gemini API key is required. Cannot initialize LLM client.');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = model;
    this.userId = userId;
  }

  /**
   * Sends a prompt to the LLM (Gemini) with a given system instruction.
   * @param systemInstruction The system prompt / context to guide the LLM behavior.
   * @param userPrompt The actual prompt from the user or system to generate a response for.
   * @returns The generated text.
   */
  public async generateContent(
    systemInstruction: string,
    userPrompt: string,
    userId?: number
  ): Promise<string> {
    const model = this.genAI.getGenerativeModel({
      model: this.model,
      systemInstruction,
    });

    try {
      const result = await Promise.race([
        model.generateContent(userPrompt),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('LLM_TIMEOUT')), 30000)
        )
      ]);
      const response = result.response;
      const usage = extractUsage(response.usageMetadata);
      const effectiveUserId = userId ?? this.userId;
      if (effectiveUserId && usage) {
        await usageService.recordUsage(effectiveUserId, this.model, usage);
      }
      return response.text();
    } catch (error) {
      if (error instanceof Error && error.message === 'LLM_TIMEOUT') {
        logger.error({ model: this.model }, 'LLM Timeout: Request exceeded 30 seconds.');
        throw new Error('LLM request timed out. Please try again later.');
      }

      const status = (error as { status?: number })?.status;
      const errMessage = error instanceof Error ? error.message : String(error);
      logger.error({ err: error, status, model: this.model }, 'Error generating content from LLM');

      if (status === 503) {
        throw new Error('LLM service is temporarily unavailable (503). Please try again later.');
      }
      if (status === 429) {
        throw new Error('LLM rate limit exceeded (429). Please try again later.');
      }
      if (status === 401 || status === 403) {
        throw new Error('Invalid or unauthorized LLM API key.');
      }

      throw new Error(
        status
          ? `LLM request failed (${status}): ${errMessage}`
          : `Failed to generate content from LLM: ${errMessage}`
      );
    }
  }

  /**
   * Initializes a stateful chat session with the given system instruction.
   * @param systemInstruction The system prompt / context to guide the LLM behavior.
   * @returns An IChatSession object that can be used to send messages and maintain history.
   */
  public startChat(systemInstruction: string, userId?: number): IChatSession {
    const model = this.genAI.getGenerativeModel({
      model: this.model,
      systemInstruction,
    });

    return new GeminiChatSessionWrapper(model.startChat(), this.model, userId ?? this.userId);
  }
}