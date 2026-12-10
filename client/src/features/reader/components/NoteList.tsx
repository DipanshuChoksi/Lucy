import { useEffect, useRef } from 'react';
import { NoteMetadata } from '../types';
import { NoteCard } from './NoteCard';

interface NoteListProps {
  notes: NoteMetadata[];
  loading: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onRename?: (e: React.MouseEvent, id: number, currentFilename: string) => void;
  onDelete: (e: React.MouseEvent, id: number) => void;
}

export function NoteList({
  notes,
  loading,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  onRename,
  onDelete,
}: NoteListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || loadingMore || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore]);
  if (loading && !notes.length) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-surface-1 border border-hairline rounded-xl p-5 min-h-[152px] flex flex-col justify-between animate-pulse"
          >
            <div className="h-5 w-16 bg-surface-2 rounded-md" />
            <div className="space-y-2 my-4">
              <div className="h-4 w-full bg-surface-2 rounded" />
              <div className="h-4 w-2/3 bg-surface-2 rounded" />
            </div>
            <div className="pt-3 border-t border-hairline/60 flex justify-between">
              <div className="h-3 w-8 bg-surface-2 rounded" />
              <div className="h-3 w-4 bg-surface-2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const processingNotes = notes.filter((n) => n.status === 'PROCESSING');
  const completedNotes = notes.filter((n) => n.status !== 'PROCESSING');

  return (
    <div className="space-y-8">
      {processingNotes.length > 0 && (
        <section className="border-b border-hairline/70 pb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
              Processing 
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {processingNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {completedNotes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onDelete={onDelete}
          />
        ))}

        {notes.length === 0 && (
          <div className="col-span-full text-center py-20 border border-dashed border-hairline rounded-xl bg-surface-1/50">
            <div className="w-11 h-11 rounded-full bg-surface-2 border border-hairline flex items-center justify-center mx-auto mb-3">
              <span className="material-symbols-outlined text-[22px] text-ink-tertiary">
                folder_open
              </span>
            </div>
            <p className="text-sm font-medium text-ink-muted">No notes found</p>
            <p className="text-xs text-ink-tertiary mt-1">
              Configure storage and ingest a YouTube video to get started.
            </p>
          </div>
        )}
      </div>

      {hasMore && <div ref={sentinelRef} className="h-4" aria-hidden="true" />}

      {loadingMore && (
        <div className="flex justify-center py-4">
          <div className="h-5 w-5 rounded-full border-2 border-hairline border-t-primary animate-spin" />
        </div>
      )}
    </div>
  );
}
