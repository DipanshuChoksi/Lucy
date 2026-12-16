'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Popup from 'reactjs-popup';
import toast from 'react-hot-toast';
import { useNotes } from '@/src/features/reader/hooks/useNotes';
import { NoteSearchBar } from '@/src/features/reader/components/NoteSearchBar';
import { NoteList } from '@/src/features/reader/components/NoteList';

export default function NoteReader() {
  const router = useRouter();
  const {
    notes,
    loading,
    loadingMore,
    hasMore,
    totalNotes,
    searchQuery,
    setSearchQuery,
    loadMore,
    createNote,
    deleteNote,
  } = useNotes();

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteStorage, setNewNoteStorage] = useState<'GITHUB' | 'S3'>('GITHUB');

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
          onNewNote={() => setIsCreateOpen(true)}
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
        open={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setNewNoteTitle('');
        }}
        modal
        nested
        overlayStyle={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', zIndex: 50 }}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newNoteTitle.trim()) return;
            const created = await createNote(newNoteTitle.trim(), newNoteStorage);
            if (created) {
              setIsCreateOpen(false);
              setNewNoteTitle('');
              router.push(`/reader/${created.id}`);
            }
          }}
          className="bg-surface-1 border border-hairline rounded-xl p-6 w-[min(90vw,400px)] shadow-xl"
        >
          <h3 className="text-base font-semibold text-ink mb-2">New Empty Note</h3>
          <p className="text-sm text-ink-muted mb-4">
            Enter a title for your new Markdown file.
          </p>
          <input
            type="text"
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            placeholder="e.g. System Design Notes"
            autoFocus
            className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink mb-4 focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <div className="mb-5">
            <span className="block text-xs font-medium text-ink-muted mb-2">
              Storage Provider
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewNoteStorage('GITHUB')}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  newNoteStorage === 'GITHUB'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-hairline text-ink-muted hover:text-ink'
                }`}
              >
                GitHub (Vault)
              </button>
              <button
                type="button"
                onClick={() => setNewNoteStorage('S3')}
                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  newNoteStorage === 'S3'
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-hairline text-ink-muted hover:text-ink'
                }`}
              >
                AWS S3
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setNewNoteTitle('');
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-hairline text-ink-muted hover:text-ink hover:bg-surface-2 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newNoteTitle.trim() || loading}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-primary hover:bg-primary-hover text-on-primary transition-colors cursor-pointer disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </form>
      </Popup>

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
