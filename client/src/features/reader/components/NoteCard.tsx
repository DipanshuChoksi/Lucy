import Link from 'next/link';
import { NoteMetadata } from '../types';

interface NoteCardProps {
  note: NoteMetadata;
  onRename: (e: React.MouseEvent, id: number, currentFilename: string) => void;
  onDelete: (e: React.MouseEvent, id: number) => void;
}

export function NoteCard({ note, onRename, onDelete }: NoteCardProps) {
  const displayName = note.filename.replace(/\.md$/, '');

  return (
    <Link
      href={`/reader/${note.id}`}
      className="relative bg-surface-1 hover:bg-surface-2 border border-hairline hover:border-hairline-strong rounded-lg p-5 cursor-pointer transition-all duration-150 flex flex-col justify-between min-h-[140px] group"
    >
      <div className="flex justify-between items-center mb-3">
        <div className="w-7 h-7 rounded-md flex items-center justify-center bg-surface-2 border border-hairline text-ink-subtle group-hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-[16px]">
            {note.storageType === 'GITHUB' ? 'folder' : 'cloud'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-caption font-mono uppercase px-2 py-0.5 rounded-xs bg-surface-2 border border-hairline text-ink-subtle">
            {note.storageType}
          </span>
          <button
            onClick={(e) => onRename(e, note.id, note.filename)}
            className="text-ink-tertiary hover:text-ink hover:bg-surface-3 p-1 rounded-xs transition-colors"
            title="Rename note"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
          </button>
          <button
            onClick={(e) => onDelete(e, note.id)}
            className="text-ink-tertiary hover:text-red-400 hover:bg-surface-3 p-1 rounded-xs transition-colors"
            title="Delete note"
          >
            <span className="material-symbols-outlined text-[16px]">delete</span>
          </button>
        </div>
      </div>

      <div className="flex-1">
        <h3
          className="text-body text-ink font-medium leading-snug line-clamp-2 group-hover:text-ink"
          title={note.filename}
        >
          {displayName}
        </h3>
      </div>

      <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-caption text-ink-tertiary">
        <span className="font-mono">.md</span>
        <span className="material-symbols-outlined text-[16px] text-ink-tertiary group-hover:text-primary transition-colors">
          arrow_forward
        </span>
      </div>
    </Link>
  );
}
