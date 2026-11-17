import Link from 'next/link';
import { NoteMetadata } from '@/src/features/reader/types';

interface RecentNotesGridProps {
  notes: NoteMetadata[];
  loading: boolean;
}

export function RecentNotesGrid({ notes, loading }: RecentNotesGridProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-ink-subtle">
        <span className="material-symbols-outlined text-[24px] animate-spin mb-2">
          progress_activity
        </span>
        <p className="text-body-sm">Loading recent notes...</p>
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-12 border border-hairline rounded-lg bg-surface-1">
        <span className="material-symbols-outlined text-[28px] text-ink-tertiary mb-2">
          folder_open
        </span>
        <p className="text-body-sm text-ink-subtle">
          No recent notes found. Ingest a YouTube stream to build your archive.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {notes.map((note) => (
        <Link
          key={note.id}
          href={`/reader/${note.id}`}
          className="relative bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-hairline-strong rounded-lg p-6 cursor-pointer transition-all duration-150 flex flex-col justify-between min-h-[140px] group"
        >
          <div className="flex justify-between items-center mb-4">
            <div className="w-8 h-8 rounded-md flex items-center justify-center bg-surface-2 border border-hairline text-ink-subtle group-hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-[18px]">
                {note.storageType === 'GITHUB' ? 'folder' : 'cloud'}
              </span>
            </div>
            <span className="text-caption font-mono uppercase px-2 py-0.5 rounded-xs bg-surface-2 border border-hairline text-ink-subtle group-hover:text-ink">
              {note.storageType}
            </span>
          </div>

          <div>
            <h3
              className="text-card-title text-ink font-medium leading-snug line-clamp-2 group-hover:text-ink"
              title={note.filename}
            >
              {note.filename.replace(/\.md$/, '')}
            </h3>
          </div>

          <div className="mt-4 pt-3 border-t border-hairline flex items-center justify-between text-caption text-ink-tertiary">
            <span>Markdown note</span>
            <span className="material-symbols-outlined text-[16px] text-ink-tertiary group-hover:text-primary transition-colors">
              arrow_forward
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
