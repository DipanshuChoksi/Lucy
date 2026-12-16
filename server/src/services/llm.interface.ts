export interface ILLMUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ILLMResponse {
  response: {
    text(): string;
    usage?: ILLMUsage;
  };
}

export interface IChatSession {
  sendMessage(message: string): Promise<ILLMResponse>;
}

export interface ILLMService {
  generateContent(systemInstruction: string, userPrompt: string, userId?: number): Promise<string>;
  startChat(systemInstruction: string, userId?: number): IChatSession;
}
