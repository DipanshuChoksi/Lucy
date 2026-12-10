'use client';

import { useState } from 'react';
import Popup from 'reactjs-popup';
import toast from 'react-hot-toast';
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

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setPendingDeleteId(id);
  };

  const confirmDelete = async () => {
    if (pendingDeleteId === null) return;
    const id = pendingDeleteId;
    const note = notes.find((n) => n.id === id);
    const noteName = note?.filename || 'Note';
    setPendingDeleteId(null);
    const deleted = await deleteNote(id);
    if (deleted) {
      toast.success(`${noteName} has been deleted`);
    }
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

      <Popup
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        modal
        nested
        overlayStyle={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', zIndex: 50 }}
      >
        <div className="bg-surface-1 border border-hairline rounded-xl p-6 w-[min(90vw,400px)] shadow-xl">
          <h3 className="text-base font-semibold text-ink mb-2">Delete Note</h3>
          <p className="text-sm text-ink-muted mb-6">
            Are you sure you want to delete this note? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPendingDeleteId(null)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-hairline text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Popup>
    </main>
  );
}
