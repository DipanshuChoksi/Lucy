'use client';

import { useNotes } from '@/src/features/reader/hooks/useNotes';
import { NoteSearchBar } from '@/src/features/reader/components/NoteSearchBar';
import { NoteList } from '@/src/features/reader/components/NoteList';

export default function NoteReader() {
  const {
    notes,
    loading,
    loadingMore,
    hasMore,
    totalNotes,
    searchQuery,
    setSearchQuery,
    loadMore,
    deleteNote,
  } = useNotes();

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    deleteNote(id);
  };

  return (
    <main className="flex-1 w-full flex flex-col bg-canvas">
      <section className="max-w-[1120px] mx-auto px-6 py-10 w-full flex-1">
        <NoteSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalNotes={totalNotes}
        />
        <NoteList
          notes={notes}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onDelete={handleDelete}
        />
      </section>
    </main>
  );
}
