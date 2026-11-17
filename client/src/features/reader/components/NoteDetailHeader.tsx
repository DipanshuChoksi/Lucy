import { useRouter } from 'next/navigation';

interface NoteDetailHeaderProps {
  title?: string;
}

export function NoteDetailHeader({ title }: NoteDetailHeaderProps) {
  const router = useRouter();

  return (
    <div className="sticky top-0 bg-canvas/90 backdrop-blur-md border-b border-hairline px-6 py-3 flex items-center z-10 justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => router.push('/reader')}
          className="p-1.5 rounded-md hover:bg-surface-1 border border-hairline text-ink-subtle hover:text-ink transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          aria-label="Back to notes"
        >
          <span className="material-symbols-outlined text-[18px]">
            arrow_back
          </span>
        </button>
        <div className="overflow-hidden">
          <span className="text-caption font-mono text-ink-tertiary uppercase block">
            Document
          </span>
          <h1 className="text-body font-medium text-ink truncate max-w-xl">
            {title || 'Document Reader'}
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-caption font-mono px-2 py-0.5 rounded-xs bg-surface-1 border border-hairline text-ink-subtle">
          Markdown
        </span>
      </div>
    </div>
  );
}
