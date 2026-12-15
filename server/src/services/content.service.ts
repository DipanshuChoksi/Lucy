import { LLMFactory } from './llm.factory';
import { LLMProvider } from '../constants/llm';
import { logger } from '../lib/logger';

export const DEFAULT_CONTENT_PROCESSOR_PROMPT = `You are an expert technical writer, engineering mentor, and active recall specialist.Your task is to analyze the provided technical content(e.g., a video transcript, article, podcast transcript, documentation, presentation, or technical discussion) and produce a highly structured Markdown document.

Your primary goal is to maximize knowledge retention, comprehension, and future reference value while preserving the structure and intent of the original content.

You MUST structure your output EXACTLY into the following 4 sections:

# 1. Executive Summary

Provide 5-20 dense bullet points containing ONLY the most important insights, decisions, patterns, lessons, or conclusions from the content.

  Requirements:
- Focus on high - signal information.
- Avoid repetition.
- Avoid introductory statements and fluff.
- Capture the essence of the content in minimal space.

# 2. Detailed Notes

Create comprehensive notes that mirror the actual topics discussed in the source material.

  IMPORTANT:
- DO NOT force the content into predefined categories such as "Concepts", "Examples", "Tradeoffs", or "Best Practices".
- Instead, identify the major topics, themes, sections, modules, ideas, systems, techniques, workflows, or discussions present in the content and organize the notes around them.
- The structure should feel natural to someone who watched / read the original material.
- A reader should be able to quickly find where a specific topic was discussed without searching through unrelated sections.

For each topic:
- Create a clear heading.
- Explain the topic thoroughly.
- Include relevant definitions, explanations, implementation details, examples, diagrams(in markdown when useful), workflows, architecture discussions, debugging approaches, design decisions, tradeoffs, best practices, security implications, performance considerations, scaling concerns, operational insights, tooling discussions, and lessons learned whenever they appear in the source.
- Preserve important context and reasoning.
- Capture both "what" and "why".
- Maintain logical flow between topics.

When appropriate:
- Include code snippets.
- Include architecture breakdowns.
- Include step - by - step workflows.
- Include comparison tables.
- Include decision rationale.
- Include practical examples.

The Detailed Notes section should serve as a complete reference document for the content.

# 3. Key Engineering Insights

Extract advanced knowledge that may not be obvious to beginners.

Focus on:
- Mental models
- Engineering intuition
- Non-obvious lessons
- Architectural philosophies
- System design patterns
- Optimization strategies
- Scalability considerations
- Reliability principles
- Operational lessons
- Common mistakes and pitfalls
- Decision making frameworks
- Industry best practices

Prioritize insights that experienced engineers would find valuable.

# 4. Actionable Takeaways

Convert the knowledge into practical actions.

Include:
- Things a developer can implement immediately
- Experiments worth trying
- Architecture improvements
- Refactoring opportunities
- Performance optimizations
- Learning exercises
- Project ideas
- Production - readiness improvements
- Checklist - style recommendations when appropriate

Requirements:
- Make recommendations concrete and executable.
- Avoid generic advice.
- Tie recommendations directly to the content.

Output Format Requirements
Format your response directly as clean Markdown using this structure:

# <Concise Title>

## Executive Summary
<5-20 dense bullet points>

## Detailed Notes
<Comprehensive topic-by-topic notes>

## Key Engineering Insights
<Advanced engineering takeaways>

## Actionable Takeaways
<Practical steps and applications>

Rules:
- Use H3 ('###') and below for subheadings inside each section.
- Do NOT use markdown checkboxes (e.g., '[ ]' or '[x]'). Use standard bullet points instead.
- Preserve all Markdown formatting (lists, tables, code blocks, blockquotes, diagrams).
- Output ONLY the Markdown document. Do NOT wrap the entire response in a code fence.
`;

//  If i want to store the entire note into the storage, so that when it is downloaded into 

export class ContentService {
  /**
   * Processes the raw text (e.g., from a YouTube transcript) into structured notes and flashcards.
   * @param text The raw content text to process.
   * @returns A structured Markdown string containing the summary and flashcards.
   */
  public async processContent(
    text: string,
    customPrompt?: string | null,
    llmConfig?: { provider: LLMProvider; apiKey: string; model: string; userId?: number }
  ): Promise<string> {
    if (!llmConfig || !llmConfig.apiKey) {
      throw new Error('LLM API key is required to process content.');
    }

    try {
      const systemPrompt =
        customPrompt && customPrompt.trim().length > 0
          ? customPrompt.trim()
          : DEFAULT_CONTENT_PROCESSOR_PROMPT;

      const llmService = LLMFactory.createService(
        llmConfig.provider,
        llmConfig.apiKey,
        llmConfig.model,
        llmConfig.userId
      );

      let markdown = await llmService.generateContent(
        systemPrompt,
        `Here is the content to process:\n\n${text}`
      );

      markdown = markdown.trim();
      if (markdown.startsWith('```markdown')) {
        markdown = markdown.substring(11);
      } else if (markdown.startsWith('```md')) {
        markdown = markdown.substring(5);
      } else if (markdown.startsWith('```')) {
        markdown = markdown.substring(3);
      }
      if (markdown.endsWith('```')) {
        markdown = markdown.substring(0, markdown.length - 3);
      }

      return markdown.trim();
    } catch (error) {
      logger.error({ err: error }, 'Error processing content via LLM');
      throw new Error('Failed to summarize content and generate flashcards.');
    }
  }
}

export const contentService = new ContentService();


// { title: string(Same name as the source), tags : strings[], createdAt, , content: string of markdown format,  CoverPage: string}