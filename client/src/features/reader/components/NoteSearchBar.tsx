interface NoteSearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalNotes: number;
}

export function NoteSearchBar({
  searchQuery,
  onSearchChange,
  totalNotes,
}: NoteSearchBarProps) {
  return (
    <header className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <span className="text-eyebrow text-ink-subtle uppercase tracking-wider block mb-1">
          Vault Archive
        </span>
        <h1 className="text-headline text-ink">Your Notes</h1>
        <p className="text-body-sm text-ink-subtle mt-0.5">
          {totalNotes} {totalNotes === 1 ? 'document' : 'documents'} synced across storage targets
        </p>
      </div>
      <div className="relative w-full sm:w-80">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle pointer-events-none text-[18px]">
          search
        </span>
        <input
          type="text"
          placeholder="Filter notes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-surface-1 border border-hairline text-ink placeholder:text-ink-tertiary rounded-md pl-9 pr-3.5 py-2 text-body-sm outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors"
        />
      </div>
    </header>
  );
}
