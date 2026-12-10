import ReactMarkdown from 'react-markdown';
import { NoteContent } from '../types';

interface NoteContentRendererProps {
  content: NoteContent;
}


const PROSE_CLASSES =
  'prose prose-invert max-w-none text-ink-muted text-md leading-relaxed prose-headings:text-ink prose-headings:font-semibold prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary-hover prose-code:font-mono prose-code:text-ink prose-code:bg-surface-2 prose-code:border prose-code:border-hairline prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-pre:bg-surface-2 prose-pre:border prose-pre:border-hairline prose-pre:rounded-lg';

export function NoteContentRenderer({ content }: NoteContentRendererProps) {
  if (!content) return null;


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
