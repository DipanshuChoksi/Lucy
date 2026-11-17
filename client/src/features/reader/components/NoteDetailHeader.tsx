import { useRouter } from 'next/navigation';

interface NoteDetailHeaderProps {
  title?: string;
}

export function NoteDetailHeader({ title }: NoteDetailHeaderProps) {
  const router = useRouter();

  return (
    <div className="sticky top-0 bg-background/90 backdrop-blur-md border-b border-outline-variant p-sm md:p-md flex items-center z-10">
      <button
        onClick={() => router.push('/reader')}
        className="p-1 md:p-sm rounded-full hover:bg-surface-variant transition-colors flex items-center justify-center shrink-0"
        aria-label="Back to notes"
      >
        <span className="material-symbols-outlined text-[20px] md:text-[24px] text-on-surface">
          arrow_back
        </span>
      </button>
      <div className="flex-1 flex justify-center overflow-hidden px-2 md:px-4">
        <h1 className="text-lg md:text-2xl font-bold text-on-surface truncate">
          {title || 'Document Reader'}
        </h1>
      </div>
      <div className="w-8 md:w-10 shrink-0" />
    </div>
  );
}

