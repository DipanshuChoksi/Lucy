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
    <div className="w-full" data-color-mode="dark">
      <MDEditor
        value={value}
        onChange={(val) => onChange(val ?? "")}
        height={height}
        preview="edit"
        previewOptions={{ skipHtml: true }}
        textareaProps={{
          placeholder,
        }}
      />
    </div>
  );
};

export default MarkdownEditor;