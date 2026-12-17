'use client';

import { RotateCcw } from 'lucide-react';
import { useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { NoteBookmark } from '@/src/features/reader/components/NoteBookmark';
import { apiFetch } from '@/src/lib/api';
import { useNoteContent } from '@/src/features/reader/hooks/useNoteContent';
import { NoteDetailHeader } from '@/src/features/reader/components/NoteDetailHeader';
import { MarkdownEditor } from '@/src/components/ui/MarkdownEditor';

export default function NoteDetailPage() {
  const { id } = useParams();
  const { noteContent, noteTitle, loading, error } = useNoteContent(id);
  const [isEditing, setIsEditing] = useState(false);
  const [draftContent, setDraftContent] = useState<string | null>(null);
  const [savedContent, setSavedContent] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    text: string;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const handleContextMenu = (e: React.MouseEvent) => {
    const selection = window.getSelection()?.toString().trim() ?? '';
    if (!selection || selection.includes('\n') || selection.length > 200) {
      return;
    }
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, text: selection });
  };
  const [renamedTitle, setRenamedTitle] = useState<string | null>(null);

  const displayedTitle =
    renamedTitle ??
    noteTitle ??
    (typeof noteContent === 'object' && noteContent !== null
      ? noteContent.title
      : undefined);

  const displayedContent =
    draftContent !== null
      ? draftContent
      : savedContent !== null
        ? savedContent
        : typeof noteContent === 'string'
          ? noteContent
          : '';

  const handleToggleEdit = () => {
    setIsEditing((prev) => !prev);
  };

  const handleSave = async () => {
    if (!id || isSaving) return;
    const contentToSave = draftContent ?? displayedContent;
    setIsSaving(true);
    try {
      await apiFetch(`/api/notes/${id}/content`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: contentToSave }),
      });
      setSavedContent(contentToSave);
      setDraftContent(null);
      setIsEditing(false);
      toast.success('Note saved!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetry = async () => {
    if (!id || isRetrying) return;
    setIsRetrying(true);
    try {
      await apiFetch(`/api/notes/${id}/retry`, { method: 'POST' });
      toast.success('Note queued for retry');
      window.location.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to retry note');
    } finally {
      setIsRetrying(false);
    }
  };

  const handleRename = async (newTitle: string) => {
    if (!id) return;
    try {
      const newFilename = newTitle.endsWith('.md') ? newTitle : `${newTitle}.md`;
      await apiFetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newFilename }),
      });
      setRenamedTitle(newTitle.replace(/\.md$/, ''));
      toast.success('Note renamed!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to rename note');
    }
  };

  const title = displayedTitle;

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
          markdownContent={displayedContent || undefined}
          isEditing={isEditing}
          isSaving={isSaving}
          onToggleEdit={typeof noteContent === 'string' ? handleToggleEdit : undefined}
          onSave={handleSave}
          onRename={handleRename}
        />

        <div
          ref={contentRef}
          onContextMenu={handleContextMenu}
          className="max-w-4xl"
        >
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
                {error || 'Status: FAILED — please try submitting the video again.'}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                disabled={isRetrying}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary-hover px-3.5 py-1.5 text-xs font-medium text-on-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw size={13} className={isRetrying ? 'animate-spin' : ''} />
                <span>{isRetrying ? 'Retrying...' : 'Retry'}</span>
              </button>
            </div>
          ) : (
            <MarkdownEditor
              value={displayedContent}
              onChange={setDraftContent}
              onSave={handleSave}
              editable={isEditing}
              className="min-h-[55vh] rounded-xl"
            />
          )}
        </div>
      </section>

      <NoteBookmark
        noteId={id}
        contentRef={contentRef}
        enabled={!loading && typeof noteContent === 'string'}
        contextMenu={contextMenu}
        onCloseContextMenu={() => setContextMenu(null)}
      />
    </main>
  );
}
