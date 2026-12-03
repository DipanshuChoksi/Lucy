import Link from "next/link";
import { NoteMetadata } from "@/src/features/reader/types";

interface RecentNotesGridProps {
  notes: NoteMetadata[];
  loading: boolean;
}

export function RecentNotesGrid({ notes, loading }: RecentNotesGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-surface-1 border border-hairline rounded-xl p-5 min-h-[148px] flex flex-col justify-between animate-pulse"
          >
            <div className="h-5 w-16 bg-surface-2 rounded-md" />
            <div className="space-y-2 my-4">
              <div className="h-4 w-full bg-surface-2 rounded" />
              <div className="h-4 w-2/3 bg-surface-2 rounded" />
            </div>
            <div className="pt-3 border-t border-hairline/60 flex justify-between">
              <div className="h-3 w-12 bg-surface-2 rounded" />
              <div className="h-3 w-4 bg-surface-2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="text-center py-14 border border-dashed border-hairline rounded-xl bg-surface-1/50">
        <div className="w-10 h-10 rounded-full bg-surface-2 border border-hairline flex items-center justify-center mx-auto mb-3">
          <span className="material-symbols-outlined text-[20px] text-ink-tertiary">
            folder_open
          </span>
        </div>
        <p className="text-sm font-medium text-ink-muted">No recent notes</p>
        <p className="text-xs text-ink-tertiary mt-1">
          Ingest a YouTube stream above to build your archive.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {notes.map((note) => {
        const isGithub = note.storageType === "GITHUB";
        return (
          <Link
            key={note.id}
            href={`/reader/${note.id}`}
            className="relative bg-surface-1/90 hover:bg-surface-2 border border-hairline hover:border-hairline-strong rounded-xl p-5 cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-10px_rgba(0,0,0,0.7)] flex flex-col justify-between min-h-[148px] group"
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
            </div>

            <div className="flex-1">
              <h3
                className="text-[15px] text-ink font-medium leading-snug line-clamp-2 group-hover:text-white transition-colors"
                title={note.filename}
              >
                {note.filename.replace(/\.(md|json)$/, "")}
              </h3>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
