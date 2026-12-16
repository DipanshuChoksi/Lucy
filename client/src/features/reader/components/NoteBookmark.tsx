'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bookmark, BookmarkCheck } from 'lucide-react';

interface BookmarkData {
  text: string;
  scrollY: number;
}

interface NoteBookmarkProps {
  noteId: string | string[] | undefined;
  contentRef: React.RefObject<HTMLDivElement | null>;
  enabled: boolean;
  contextMenu: { x: number; y: number; text: string } | null;
  onCloseContextMenu: () => void;
}

export const NoteBookmark: React.FC<NoteBookmarkProps> = ({
  noteId,
  contentRef,
  enabled,
  contextMenu,
  onCloseContextMenu,
}) => {
  const [bookmark, setBookmark] = useState<BookmarkData | null>(null);

  useEffect(() => {
    if (!noteId) return;
    const saved = localStorage.getItem(`lucy_bookmark_${noteId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.text === 'string' && typeof parsed.scrollY === 'number') {
          setBookmark(parsed);
        }
      } catch {
        // Ignore invalid format
      }
    }
  }, [noteId]);

  useEffect(() => {
    if (!contextMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseContextMenu();
    };
    window.addEventListener('click', onCloseContextMenu);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', onCloseContextMenu);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [contextMenu, onCloseContextMenu]);

  const handleSaveBookmark = () => {
    if (!noteId || !contextMenu) return;
    const nextBookmark = { text: contextMenu.text, scrollY: Math.round(window.scrollY) };
    localStorage.setItem(`lucy_bookmark_${noteId}`, JSON.stringify(nextBookmark));
    setBookmark(nextBookmark);
    window.getSelection()?.removeAllRanges();
    onCloseContextMenu();
    toast.success('Reading bookmark saved');
  };

  const handleResumePosition = () => {
    if (!bookmark) return;
    const container = contentRef.current;
    if (container) {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const idx = node.textContent?.indexOf(bookmark.text) ?? -1;
        if (idx !== -1 && node.parentNode) {
          const range = document.createRange();
          range.setStart(node, idx);
          range.setEnd(node, idx + bookmark.text.length);

          const mark = document.createElement('mark');
          mark.style.backgroundColor = 'rgba(59, 130, 246, 0.35)';
          mark.style.color = 'inherit';
          mark.style.borderRadius = '3px';
          mark.style.paddingInline = '2px';
          range.surroundContents(mark);
          mark.scrollIntoView({ behavior: 'smooth', block: 'center' });

          setTimeout(() => {
            const parent = mark.parentNode;
            if (!parent) return;
            while (mark.firstChild) {
              parent.insertBefore(mark.firstChild, mark);
            }
            parent.removeChild(mark);
            parent.normalize();
          }, 1000);
          return;
        }
      }
    }
    window.scrollTo({ top: bookmark.scrollY, behavior: 'smooth' });
  };

  return (
    <>
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed z-50 min-w-44 rounded-lg border border-hairline bg-surface-2 p-1 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleSaveBookmark}
            className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-3 transition-colors cursor-pointer"
          >
            <Bookmark size={14} className="text-primary" />
            <span>Bookmark this line</span>
          </button>
        </div>
      )}

      {enabled && bookmark !== null && (
        <div className="fixed bottom-6 right-6 z-30 flex items-center rounded-full border border-hairline bg-surface-2/90 backdrop-blur-md p-1.5 shadow-lg">
          <button
            type="button"
            onClick={handleResumePosition}
            title={`Resume: "${bookmark.text}"`}
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-primary hover:text-primary-hover hover:bg-surface-3 transition-colors cursor-pointer"
          >
            <BookmarkCheck size={14} />
            <span>Resume</span>
          </button>
        </div>
      )}
    </>
  );
};
