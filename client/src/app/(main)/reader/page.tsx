'use client';

import { useNotes } from '@/src/features/reader/hooks/useNotes';
import { NoteSearchBar } from '@/src/features/reader/components/NoteSearchBar';
import { NoteList } from '@/src/features/reader/components/NoteList';

export default function NoteReader() {
  const {
    notes,
    loading,
    searchQuery,
    setSearchQuery,
    deleteNote,
    renameNote,
  } = useNotes();

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    deleteNote(id);
  };

  const handleRename = (e: React.MouseEvent, id: number, currentFilename: string) => {
    e.preventDefault();
    e.stopPropagation();
    renameNote(id, currentFilename);
  };

  return (
    <main className="flex-1 flex flex-col md:ml-64 min-h-screen bg-background">
      <section className="w-full flex-col p-md bg-surface-container-lowest h-screen overflow-y-auto">
        <NoteSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalNotes={notes.length}
        />
        <NoteList
          notes={notes}
          loading={loading}
          onRename={handleRename}
          onDelete={handleDelete}
        />
      </section>
    </main>
  );
}
