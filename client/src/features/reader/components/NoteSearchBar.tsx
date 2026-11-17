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
    <header className="mb-lg flex flex-col gap-4">
      <div>
        <h1 className="font-display text-headline-md text-on-background mb-xs">Your Notes</h1>
        <p className="font-body-sm text-on-surface-variant">
          {totalNotes} notes found across your storage.
        </p>
      </div>
      <div className="relative w-full max-w-md min-w-[300px] sm:min-w-[400px]">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
          search
        </span>
        <input
          type="text"
          placeholder="Search notes by title..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full min-h-[48px] pl-10 pr-4 py-2 rounded-xl border border-outline-variant bg-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-on-surface"
        />
      </div>
    </header>
  );
}

