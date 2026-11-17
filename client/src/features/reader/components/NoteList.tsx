import { NoteMetadata } from '../types';
import { NoteCard } from './NoteCard';

interface NoteListProps {
  notes: NoteMetadata[];
  loading: boolean;
  onRename: (e: React.MouseEvent, id: number, currentFilename: string) => void;
  onDelete: (e: React.MouseEvent, id: number) => void;
}

export function NoteList({ notes, loading, onRename, onDelete }: NoteListProps) {
  if (loading && !notes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-ink-subtle">
        <span className="material-symbols-outlined text-[24px] animate-spin mb-2">
          progress_activity
        </span>
        <p className="text-body-sm">Loading notes from storage...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}

      {notes.length === 0 && (
        <div className="col-span-full text-center py-16 border border-hairline rounded-lg bg-surface-1">
          <span className="material-symbols-outlined text-[28px] text-ink-tertiary mb-2">
            folder_open
          </span>
          <p className="text-body-sm text-ink-subtle">
            No notes found. Configure storage and ingest a YouTube video to get started.
          </p>
        </div>
      )}
    </div>
  );
}
