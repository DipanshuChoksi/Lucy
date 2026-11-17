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
      <div className="space-y-12">
        {SECTION_KEYS.map((key) => {
          const section = content[key];
          if (!section) return null;

          return (
            <div
              key={key}
              className="prose prose-sm md:prose-lg prose-p:leading-snug prose-li:leading-snug md:prose-p:leading-relaxed md:prose-li:leading-relaxed dark:prose-invert max-w-none prose-headings:font-display prose-a:text-primary border border-outline-variant p-6 rounded-2xl bg-surface"
            >
              <h2 className="mb-6 pb-2 border-b border-outline-variant text-on-surface">
                {section.title}
              </h2>
              <ReactMarkdown>{section.content}</ReactMarkdown>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="prose prose-sm md:prose-lg prose-p:leading-snug prose-li:leading-snug md:prose-p:leading-relaxed md:prose-li:leading-relaxed dark:prose-invert max-w-none prose-headings:font-display prose-a:text-primary">
      <ReactMarkdown>
        {typeof content === 'string' ? content : 'Invalid content format'}
      </ReactMarkdown>
    </div>
  );
}

