import Link from "next/link";
import { NoteMetadata } from "../types";

interface NoteCardProps {
  note: NoteMetadata;
  onDelete: (e: React.MouseEvent, id: number) => void;
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const displayName = note.filename.replace(/\.(md|json)$/, "");
  const isGithub = note.storageType === "GITHUB";

  return (
    <Link
      href={`/reader/${note.id}`}
      className="relative bg-surface-1/90 hover:bg-surface-2 border border-hairline hover:border-hairline-strong rounded-xl p-5 cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.7)] flex flex-col justify-between min-h-[152px] group"
    >
      <div className="flex justify-between items-center mb-4">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wide px-2 py-0.5 rounded-md border ${
            isGithub
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-primary/10 border-primary/25 text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[13px]">
            {isGithub ? "folder" : "cloud"}
          </span>
          {note.storageType}
        </span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            onClick={(e) => onDelete(e, note.id)}
            className="text-ink-tertiary hover:text-red-400 hover:bg-red-500/10 p-1.5 rounded-md transition-colors"
            title="Delete note"
          >
            <span className="material-symbols-outlined text-[15px]">
              delete
            </span>
          </button>
        </div>
      </div>

      <div className="flex-1">
        <h3
          className="text-[15px] text-ink font-medium leading-snug line-clamp-2 group-hover:text-white transition-colors"
          title={note.filename}
        >
          {displayName}
        </h3>
      </div>
    </Link>
  );
}
