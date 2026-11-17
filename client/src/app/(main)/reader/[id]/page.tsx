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

  return (
    <main className="flex-1 flex flex-col md:ml-60 min-h-screen bg-canvas">
      <section className="flex-1 bg-canvas flex flex-col relative">
        <NoteDetailHeader title={title} />

        <div className="p-6 lg:p-10 max-w-4xl w-full mx-auto pb-32">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-ink-subtle gap-3">
              <span className="material-symbols-outlined animate-spin text-[28px]">
                progress_activity
              </span>
              <p className="text-body-sm">Loading markdown content...</p>
            </div>
          ) : error ? (
            <div className="text-center text-red-400 mt-12 bg-surface-1 border border-hairline p-6 rounded-lg">
              {error}
            </div>
          ) : (
            <NoteContentRenderer content={noteContent} />
          )}
        </div>
      </section>
    </main>
  );
}
