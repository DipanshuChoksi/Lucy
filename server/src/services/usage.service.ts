import { prisma } from '../lib/prisma';

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

class UsageService {
  async recordUsage(userId: number, modelName: string, usage: TokenUsage): Promise<void> {
    if (usage.totalTokens <= 0 && usage.promptTokens <= 0 && usage.completionTokens <= 0) {
      return;
    }

    await prisma.modelUsage.upsert({
      where: {
        userId_modelName: { userId, modelName },
      },
      create: {
        userId,
        modelName,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        totalTokens: usage.totalTokens,
      },
      update: {
        promptTokens: { increment: usage.promptTokens },
        completionTokens: { increment: usage.completionTokens },
        totalTokens: { increment: usage.totalTokens },
      },
    });
  }

  async getUserUsage(userId: number) {
    return prisma.modelUsage.findMany({
      where: { userId },
      orderBy: { totalTokens: 'desc' },
    });
  }
}

export const usageService = new UsageService();
