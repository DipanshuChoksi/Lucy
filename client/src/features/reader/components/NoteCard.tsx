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
      className="relative overflow-hidden border rounded-2xl p-lg cursor-pointer transition-all duration-300 ease-out flex flex-col justify-between min-h-[140px] group bg-surface hover:bg-surface-container-high border-outline-variant hover:border-primary/50 text-on-surface hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-md">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors bg-surface-container-high text-secondary group-hover:bg-primary/10 group-hover:text-primary">
            <span className="material-symbols-outlined text-[20px]">
              {note.storageType === 'GITHUB' ? 'folder_data' : 'cloud'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full border transition-colors border-outline-variant text-on-surface-variant group-hover:border-primary/30 group-hover:text-primary">
              {note.storageType}
            </span>
            <button
              onClick={(e) => onRename(e, note.id, note.filename)}
              className="text-primary/70 hover:text-primary hover:bg-primary/10 p-1.5 rounded-full transition-colors"
              title="Rename note"
            >
              <span className="material-symbols-outlined text-[18px]">edit</span>
            </button>
            <button
              onClick={(e) => onDelete(e, note.id)}
              className="text-error/70 hover:text-error hover:bg-error/10 p-1.5 rounded-full transition-colors"
              title="Delete note"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          </div>
        </div>
        <h3
          className="font-headline-sm text-body-lg font-semibold leading-snug line-clamp-3"
          title={note.filename}
        >
          {displayName}
        </h3>
      </div>
    </Link>
  );
}

