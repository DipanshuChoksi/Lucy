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
      <div className="text-center text-on-surface-variant py-xl font-body-md">
        Loading...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-sm">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}

      {notes.length === 0 && (
        <div className="col-span-full text-center py-xl border border-dashed border-outline-variant rounded-xl mt-md">
          <span className="material-symbols-outlined text-[32px] text-secondary mb-sm">
            note_stack
          </span>
          <p className="text-on-surface-variant font-body-sm px-md">
            No notes found. Configure storage and ingest a video.
          </p>
        </div>
      )}
    </div>
  );
}

