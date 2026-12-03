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

const PROSE_CLASSES =
  'prose prose-invert max-w-none text-ink-muted text-md leading-relaxed prose-headings:text-ink prose-headings:font-semibold prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary-hover prose-code:font-mono prose-code:text-ink prose-code:bg-surface-2 prose-code:border prose-code:border-hairline prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-pre:bg-surface-2 prose-pre:border prose-pre:border-hairline prose-pre:rounded-lg';

export function NoteContentRenderer({ content }: NoteContentRendererProps) {
  if (!content) return null;

  if (typeof content === 'object') {
    return (
      <div className="space-y-6">
        {SECTION_KEYS.map((key) => {
          const section = content[key];
          if (!section) return null;

          return (
            <article
              key={key}
              className="pb-8 border-b border-hairline/60 last:border-b-0"
            >
              <h2 className="text-lg font-semibold tracking-tight text-ink mb-4 pb-3.5">
                {section.title}
              </h2>
              <div className={PROSE_CLASSES}>
                <ReactMarkdown>{section.content}</ReactMarkdown>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <article className="pb-8">
      <div className={PROSE_CLASSES}>
        <ReactMarkdown>
          {typeof content === 'string' ? content : 'Invalid content format'}
        </ReactMarkdown>
      </div>
    </article>
  );
}
