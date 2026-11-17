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
    <main className="flex-1 flex flex-col md:ml-64 min-h-screen relative bg-background">
      <section className="flex-1 bg-background flex flex-col relative">
        <NoteDetailHeader title={title} />

        <div className="p-md lg:p-xl max-w-4xl w-full mx-auto pb-32">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-on-surface-variant gap-md">
              <span className="material-symbols-outlined animate-spin text-[32px]">
                progress_activity
              </span>
              <p className="font-body-lg">Loading markdown content...</p>
            </div>
          ) : error ? (
            <div className="text-center text-error mt-xl">{error}</div>
          ) : (
            <NoteContentRenderer content={noteContent} />
          )}
        </div>
      </section>
    </main>
  );
}
