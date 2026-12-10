'use client';

import { useParams } from 'next/navigation';
import { useNoteContent } from '@/src/features/reader/hooks/useNoteContent';
import { NoteDetailHeader } from '@/src/features/reader/components/NoteDetailHeader';
import { NoteContentRenderer } from '@/src/features/reader/components/NoteContentRenderer';

export default function NoteDetailPage() {
  const { id } = useParams();
  const { noteContent, loading, error } = useNoteContent(id);

  const title =
    typeof noteContent === 'object' && noteContent !== null
      ? noteContent.title
      : undefined;

  const noteStatus =
    typeof noteContent === 'object' &&
    noteContent !== null &&
    'status' in noteContent
      ? (noteContent.status as string)
      : undefined;

  return (
    <main className="flex-1 w-full flex flex-col bg-canvas">
      <section className="max-w-280 mx-auto px-6 py-10 w-full flex-1">
        <NoteDetailHeader
          title={title}
          markdownContent={typeof noteContent === 'string' ? noteContent : undefined}
        />

        <div className="max-w-4xl">
          {loading ? (
            <div className="space-y-8">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="pb-8 border-b border-hairline/60 last:border-b-0 space-y-4 animate-pulse"
                >
                  <div className="h-5 w-48 bg-surface-2 rounded" />
                  <div className="space-y-2.5 pt-2">
                    <div className="h-3.5 w-full bg-surface-2 rounded" />
                    <div className="h-3.5 w-5/6 bg-surface-2 rounded" />
                    <div className="h-3.5 w-2/3 bg-surface-2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center text-red-400 mt-12 bg-red-500/5 border border-red-500/20 p-6 rounded-xl text-sm">
              {error}
            </div>
          ) : noteStatus === 'PROCESSING' ? (
            <div className="mt-8 border border-hairline rounded-xl bg-surface-1/60 p-8 text-center">
              <span className="material-symbols-outlined text-[28px] text-primary animate-spin mb-3 inline-block">
                progress_activity
              </span>
              <p className="text-sm font-medium text-ink">
                This note is currently being processed
              </p>
              <p className="text-xs text-ink-subtle mt-1">
                Status: PROCESSING — check back in a moment once the background job completes.
              </p>
            </div>
          ) : noteStatus === 'FAILED' ? (
            <div className="mt-8 border border-red-500/20 rounded-xl bg-red-500/5 p-8 text-center">
              <p className="text-sm font-medium text-red-400">
                Video processing failed
              </p>
              <p className="text-xs text-ink-subtle mt-1">
                Status: FAILED — please try submitting the video again.
              </p>
            </div>
          ) : (
            <NoteContentRenderer content={noteContent} />
          )}
        </div>
      </section>
    </main>
  );
}
