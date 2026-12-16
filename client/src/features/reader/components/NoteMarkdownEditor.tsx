'use client';

import React, { useEffect, useRef } from 'react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import '@blocknote/core/fonts/inter.css';

interface NoteMarkdownEditorProps {
  initialContent: string;
  onChange: (markdown: string) => void;
  onSave?: () => void;
}

export const NoteMarkdownEditor: React.FC<NoteMarkdownEditorProps> = ({
  initialContent,
  onChange,
  onSave,
}) => {
  const editor = useCreateBlockNote();
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (hasLoadedRef.current || !initialContent) return;
    let cancelled = false;
    async function loadMarkdown() {
      const blocks = await editor.tryParseMarkdownToBlocks(initialContent);
      if (!cancelled) {
        hasLoadedRef.current = true;
        editor.replaceBlocks(editor.document, blocks);
      }
    }
    loadMarkdown();
    return () => {
      cancelled = true;
    };
  }, [editor, initialContent]);

  return (
    <div
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          onSave?.();
        }
      }}
      className="min-h-[55vh] rounded-xl border border-hairline bg-surface-1 overflow-hidden focus-within:ring-2 focus-within:ring-primary/40"
    >
      <BlockNoteView
        editor={editor}
        theme="dark"
        onChange={async () => {
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          onChange(markdown);
        }}
      />
    </div>
  );
};
