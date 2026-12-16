"use client";

import React, { useEffect, useRef } from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";

interface MarkdownEditorProps {
  value: string;
  onChange?: (value: string) => void;
  onSave?: () => void;
  editable?: boolean;
  height?: number;
  maxHeight?: number;
  className?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  onSave,
  editable = true,
  height,
  maxHeight,
  className = "",
}) => {
  const editor = useCreateBlockNote();
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (hasLoadedRef.current || !value) return;
    let cancelled = false;
    async function loadMarkdown() {
      const blocks = await editor.tryParseMarkdownToBlocks(value);
      if (!cancelled) {
        hasLoadedRef.current = true;
        editor.replaceBlocks(editor.document, blocks);
      }
    }
    loadMarkdown();
    return () => {
      cancelled = true;
    };
  }, [editor, value]);

  return (
    <div
      style={{
        ...(height ? { minHeight: height } : {}),
        ...(maxHeight ? { maxHeight } : {}),
      }}
      onKeyDown={(e) => {
        if (editable && onSave && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          onSave();
        }
      }}
      className={`lucy-blocknote w-full ${
        maxHeight ? "overflow-y-auto" : "overflow-hidden"
      } ${
        editable
          ? "rounded-lg border border-hairline bg-surface-1 focus-within:border-primary/70 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-150"
          : "bg-transparent"
      } ${className}`}
    >
      <style jsx global>{`
        .lucy-blocknote .bn-container[data-color-scheme="dark"] {
          --bn-colors-editor-background: transparent;
          --bn-colors-editor-text: var(--color-ink, #f7f8f8);
          --bn-colors-menu-background: var(--color-surface-2, #141516);
          --bn-colors-menu-text: var(--color-ink, #f7f8f8);
          --bn-colors-tooltip-background: var(--color-surface-3, #18191a);
          --bn-colors-tooltip-text: var(--color-ink, #f7f8f8);
          --bn-colors-hovered-background: var(--color-surface-3, #18191a);
          --bn-colors-hovered-text: var(--color-ink, #f7f8f8);
          --bn-colors-selected-background: var(--color-primary, #5e6ad2);
          --bn-colors-selected-text: var(--color-on-primary, #ffffff);
          --bn-colors-disabled-background: var(--color-surface-2, #141516);
          --bn-colors-disabled-text: var(--color-ink-tertiary, #62666d);
          --bn-colors-shadow: rgba(0, 0, 0, 0.5);
          --bn-colors-border: var(--color-hairline, #23252a);
          --bn-colors-side-menu: var(--color-ink-subtle, #8a8f98);
          --bn-font-family: var(--font-text, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
        }
        .lucy-blocknote .bn-editor {
          background-color: transparent;
          padding-block: 12px;
          padding-inline: ${editable ? "12px" : "0px"};
          font-size: 14px;
          line-height: 1.55;
        }
        .lucy-blocknote .bn-block-content {
          padding-block: 2px;
        }
        .lucy-blocknote [data-content-type="heading"][data-level="1"] {
          font-size: 1.5rem;
          line-height: 1.3;
          font-weight: 600;
          letter-spacing: -0.02em;
        }
        .lucy-blocknote [data-content-type="heading"][data-level="2"] {
          font-size: 1.25rem;
          line-height: 1.35;
          font-weight: 600;
          letter-spacing: -0.015em;
        }
        .lucy-blocknote [data-content-type="heading"][data-level="3"] {
          font-size: 1.0625rem;
          line-height: 1.4;
          font-weight: 600;
        }
        @media (min-width: 768px) {
          .lucy-blocknote .bn-editor {
            padding-block: 16px;
            padding-inline: ${editable ? "24px" : "0px"};
            font-size: 15.5px;
            line-height: 1.68;
          }
          .lucy-blocknote .bn-block-content {
            padding-block: 3px;
          }
          .lucy-blocknote [data-content-type="heading"][data-level="1"] {
            font-size: 1.75rem;
            margin-top: 1.25rem;
            margin-bottom: 0.5rem;
          }
          .lucy-blocknote [data-content-type="heading"][data-level="2"] {
            font-size: 1.4rem;
            margin-top: 1rem;
            margin-bottom: 0.375rem;
          }
          .lucy-blocknote [data-content-type="heading"][data-level="3"] {
            font-size: 1.15rem;
            margin-top: 0.75rem;
            margin-bottom: 0.25rem;
          }
        }
        .lucy-blocknote .bn-block-content code {
          font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
          background-color: var(--color-surface-2, #141516);
          border: 1px solid var(--color-hairline, #23252a);
          border-radius: 5px;
          padding: 0.1em 0.35em;
        }
        .lucy-blocknote .bn-block-group .bn-block-group {
          border-left-color: rgba(255, 255, 255, 0.08);
        }
        .lucy-blocknote .bn-block-content a {
          color: var(--color-primary, #5e6ad2);
        }
        .lucy-blocknote .bn-block-content a:hover {
          color: var(--color-primary-hover, #828fff);
        }
      `}</style>
      <BlockNoteView
        editor={editor}
        editable={editable}
        theme="dark"
        onChange={async () => {
          if (!editable || !onChange) return;
          const markdown = await editor.blocksToMarkdownLossy(editor.document);
          onChange(markdown);
        }}
      />
    </div>
  );
};

export default MarkdownEditor;
