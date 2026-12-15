import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface NoteDetailHeaderProps {
  title?: string;
  markdownContent?: string;
  isEditing?: boolean;
  isSaving?: boolean;
  onToggleEdit?: () => void;
  onSave?: () => void;
  onRename?: (newTitle: string) => Promise<void> | void;
}

export function NoteDetailHeader({
  title,
  markdownContent,
  isEditing = false,
  isSaving = false,
  onToggleEdit,
  onSave,
  onRename,
}: NoteDetailHeaderProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  const startRename = () => {
    if (!onRename) return;
    setTitleDraft(title || '');
    setIsRenaming(true);
  };

  const commitRename = async () => {
    setIsRenaming(false);
    const trimmed = titleDraft.trim();
    if (!trimmed || trimmed === title || !onRename) return;
    await onRename(trimmed);
  };

  const handleCopy = async () => {
    if (!markdownContent) return;
    try {
      await navigator.clipboard.writeText(markdownContent);
      setCopied(true);
      toast.success('Markdown copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy markdown');
    }
  };

  return (
    <header className="mb-5 pb-4 sm:mb-8 sm:pb-6 border-b border-hairline/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-5 min-w-0">
      <div className="min-w-0">
        <span className="text-[10px] sm:text-[11px] font-mono text-primary/90 uppercase tracking-[0.14em] block mb-0.5 sm:mb-1">
          Document
        </span>
        {isRenaming ? (
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              } else if (e.key === 'Escape') {
                setIsRenaming(false);
              }
            }}
            autoFocus
            className="text-xl sm:text-2xl font-semibold tracking-tight text-ink bg-transparent border-b border-primary focus:outline-none w-full"
          />
        ) : (
          <h1
            onClick={startRename}
            title={onRename ? 'Click to rename note' : undefined}
            className={`text-xl sm:text-2xl font-semibold tracking-tight text-ink truncate ${
              onRename ? 'cursor-pointer hover:text-primary transition-colors' : ''
            }`}
          >
            {title || 'Document Reader'}
          </h1>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {markdownContent && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted hover:text-ink transition-all duration-150 active:scale-[0.98] cursor-pointer"
            aria-label="Copy markdown"
          >
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copied' : 'Copy MD'}</span>
          </button>
        )}
        {onToggleEdit && (
          <>
            {isEditing && onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 bg-primary hover:bg-primary-hover text-on-primary transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                <span>{isSaving ? 'Saving...' : 'Save'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleEdit}
              className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted hover:text-ink transition-all duration-150 active:scale-[0.98] cursor-pointer"
            >
              <span>{isEditing ? 'Read Mode' : 'Edit'}</span>
            </button>
          </>
        )}
        <button
          onClick={() => router.push('/reader')}
          className="group inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted hover:text-ink transition-all duration-150 active:scale-[0.98] cursor-pointer"
          aria-label="Back to notes"
        >
          <span className="material-symbols-outlined text-[16px] sm:text-[18px] group-hover:-translate-x-0.5 transition-transform duration-150">
            arrow_back
          </span>
          <span>Back</span>
        </button>
      </div>
    </header>
  );
}
