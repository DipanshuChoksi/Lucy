import { useRouter } from 'next/navigation';

interface NoteDetailHeaderProps {
  title?: string;
}

export function NoteDetailHeader({ title }: NoteDetailHeaderProps) {
  const router = useRouter();

  return (
    <header className="mb-5 pb-4 sm:mb-8 sm:pb-6 border-b border-hairline/70 flex items-center justify-between gap-3 sm:gap-5 min-w-0">
      <div className="min-w-0">
        <span className="text-[10px] sm:text-[11px] font-mono text-primary/90 uppercase tracking-[0.14em] block mb-0.5 sm:mb-1">
          Document
        </span>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink truncate">
          {title || 'Document Reader'}
        </h1>
      </div>
      <button
        onClick={() => router.push('/reader')}
        className="group inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted hover:text-ink transition-all duration-150 active:scale-[0.98] shrink-0 cursor-pointer"
        aria-label="Back to notes"
      >
        <span className="material-symbols-outlined text-[16px] sm:text-[18px] group-hover:-translate-x-0.5 transition-transform duration-150">
          arrow_back
        </span>
        <span>Back</span>
      </button>
    </header>
  );
}
