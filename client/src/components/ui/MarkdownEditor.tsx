"use client";

import React from "react";
import MDEditor from "@uiw/react-md-editor";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  placeholder,
  height = 220,
}) => {
  return (
    <div
      className="lucy-md-editor w-full rounded-lg border border-hairline bg-surface-1 overflow-hidden focus-within:border-primary/70 focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-150"
      data-color-mode="dark"
    >
      <style jsx global>{`
        .lucy-md-editor .w-md-editor {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: var(--color-ink, #f4f4f5) !important;
          --md-editor-background-color: transparent;
        }
        .lucy-md-editor .w-md-editor-toolbar {
          background-color: var(--color-surface-2, rgba(255, 255, 255, 0.03)) !important;
          border-bottom: 1px solid var(--color-hairline, rgba(255, 255, 255, 0.08)) !important;
          padding: 6px 8px !important;
        }
        .lucy-md-editor .w-md-editor-toolbar li > button {
          color: var(--color-ink-muted, #a1a1aa) !important;
          border-radius: 6px !important;
        }
        .lucy-md-editor .w-md-editor-toolbar li > button:hover,
        .lucy-md-editor .w-md-editor-toolbar li.active > button {
          background-color: var(--color-surface-1, rgba(255, 255, 255, 0.08)) !important;
          color: var(--color-ink, #f4f4f5) !important;
        }
        .lucy-md-editor .w-md-editor-content {
          background-color: transparent !important;
        }
        .lucy-md-editor .w-md-editor-text-pre > code,
        .lucy-md-editor .w-md-editor-text-input {
          font-size: 14px !important;
          line-height: 1.6 !important;
        }
        .lucy-md-editor .w-md-editor-preview {
          background-color: transparent !important;
          box-shadow: inset 1px 0 0 0 var(--color-hairline, rgba(255, 255, 255, 0.08)) !important;
        }
        .lucy-md-editor .wmde-markdown {
          background-color: transparent !important;
          color: var(--color-ink-muted, #a1a1aa) !important;
          font-size: 14px !important;
        }
      `}</style>
      <MDEditor
        value={value}
        onChange={(val) => onChange(val ?? "")}
        height={height}
        preview="edit"
        previewOptions={{
          rehypeRewrite: (node) => {
            if (
              node.type === "element" &&
              typeof document !== "undefined" &&
              document.createElement(node.tagName) instanceof HTMLUnknownElement
            ) {
              node.tagName = "span";
            }
          },
        }}
        textareaProps={{
          placeholder,
        }}
      />
    </div>
  );
};

export default MarkdownEditor;