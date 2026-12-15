import { PageHeader } from "@/src/components/ui/PageHeader";

interface NoteSearchBarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  totalNotes?: number;
  onNewNote?: () => void;
}

export function NoteSearchBar({
  searchQuery = "",
  onSearchChange,
  totalNotes,
  onNewNote,
}: NoteSearchBarProps) {
  return (
    <div className="sticky top-14 md:top-0 z-20 bg-canvas/95 backdrop-blur-sm -mx-6 px-6 pt-2 pb-1">
      <PageHeader
        eyebrow="Vault Archive"
        title="Your Notes"
        description="Synced engineering knowledge across your storage targets"
        badge={undefined}
        action={
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {onSearchChange && (
              <div className="relative flex-1 sm:w-72 group">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary group-focus-within:text-primary transition-colors pointer-events-none text-[18px]">
                search
              </span>
              <input
                type="text"
                placeholder="Filter notes..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-surface-1/80 hover:bg-surface-1 border border-hairline text-ink placeholder:text-ink-tertiary rounded-lg pl-9 pr-8 py-2 text-sm outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/20 transition-all duration-150"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink transition-colors p-0.5 rounded"
                  title="Clear search"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    close
                  </span>
                </button>
              )}
            </div>
            )}
            {onNewNote && (
              <button
                type="button"
                onClick={onNewNote}
                className="px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary-hover text-on-primary transition-colors cursor-pointer shrink-0"
              >
                + New Note
              </button>
            )}
          </div>
        }
      />
    </div>
  );
}
