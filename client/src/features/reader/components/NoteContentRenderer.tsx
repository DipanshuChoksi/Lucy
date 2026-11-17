import ReactMarkdown from 'react-markdown';
import { NoteContent } from '../types';

interface NoteContentRendererProps {
  content: NoteContent;
}

const SECTION_KEYS = [
  'executive-summary',
  'detailed-notes',
  'key-engineering-insights',
  'actionable-takeaways',
] as const;

export function NoteContentRenderer({ content }: NoteContentRendererProps) {
  if (!content) return null;

  if (typeof content === 'object') {
    return (
      <div className="space-y-6">
        {SECTION_KEYS.map((key) => {
          const section = content[key];
          if (!section) return null;

          return (
            <div
              key={key}
              className="bg-surface-1 border border-hairline rounded-lg p-6 md:p-8"
            >
              <h2 className="text-card-title text-ink font-semibold mb-4 pb-3 border-b border-hairline">
                {section.title}
              </h2>
              <div className="prose prose-invert max-w-none text-ink-muted text-body-sm leading-relaxed prose-headings:text-ink prose-headings:font-display prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary-hover prose-code:font-mono prose-code:text-ink prose-code:bg-surface-2 prose-code:border prose-code:border-hairline prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-xs prose-pre:bg-surface-2 prose-pre:border prose-pre:border-hairline">
                <ReactMarkdown>{section.content}</ReactMarkdown>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="bg-surface-1 border border-hairline rounded-lg p-6 md:p-8">
      <div className="prose prose-invert max-w-none text-ink-muted text-body-sm leading-relaxed prose-headings:text-ink prose-headings:font-display prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary-hover prose-code:font-mono prose-code:text-ink prose-code:bg-surface-2 prose-code:border prose-code:border-hairline prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-xs prose-pre:bg-surface-2 prose-pre:border prose-pre:border-hairline">
        <ReactMarkdown>
          {typeof content === 'string' ? content : 'Invalid content format'}
        </ReactMarkdown>
      </div>
    </div>
  );
}
