import React from 'react';

export type LibraryCardProps = {
  status?: 'completed' | 'processing';
  title: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  duration?: string;
  tags?: string[];
  dateAdded?: string;
  progress?: number; // 0-100 for processing state
};

export const LibraryCard: React.FC<LibraryCardProps> = ({
  status = 'completed',
  title,
  description,
  imageUrl,
  imageAlt = "thumbnail",
  duration,
  tags = [],
  dateAdded,
  progress = 66,
}) => {
  if (status === 'processing') {
    return (
      <article className="bg-surface-1 border border-hairline rounded-lg overflow-hidden relative flex flex-col">
        <div className="absolute top-0 left-0 w-full h-0.5 bg-surface-3">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="aspect-video relative overflow-hidden bg-surface-2 flex items-center justify-center">
          <span className="material-symbols-outlined text-ink-subtle text-3xl animate-spin">
            progress_activity
          </span>
        </div>
        <div className="p-6 flex flex-col flex-1 justify-center items-center text-center">
          <span className="text-eyebrow text-primary uppercase tracking-wider mb-2 font-mono">
            Synthesizing
          </span>
          <p className="text-body text-ink font-medium line-clamp-1">{title}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-surface-1 border border-hairline hover:border-hairline-strong rounded-lg overflow-hidden transition-all duration-200 group cursor-pointer flex flex-col hover:bg-surface-2">
      <div className="aspect-video relative overflow-hidden bg-surface-2 border-b border-hairline">
        {imageUrl && (
          <img
            alt={imageAlt}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
            src={imageUrl}
          />
        )}
        {duration && (
          <div className="absolute bottom-2 right-2 bg-canvas/90 border border-hairline text-ink-muted text-caption font-mono px-2 py-0.5 rounded-xs">
            {duration}
          </div>
        )}
      </div>
      <div className="p-6 flex flex-col flex-1 min-w-0">
        {tags.length > 0 && (
          <div className="flex gap-1.5 mb-3 flex-wrap">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="bg-surface-2 border border-hairline text-ink-muted px-2 py-0.5 rounded-xs text-caption font-mono"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-card-title text-ink mb-2 line-clamp-2 group-hover:text-ink">
          {title}
        </h3>
        {description && (
          <p className="text-body-sm text-ink-subtle line-clamp-3 mb-4 flex-1">
            {description}
          </p>
        )}
        <div className="flex justify-between items-center mt-auto pt-4 border-t border-hairline">
          <span className="text-caption text-ink-tertiary">
            {dateAdded ? `Added ${dateAdded}` : ''}
          </span>
          <span className="material-symbols-outlined text-ink-tertiary group-hover:text-primary transition-colors text-[18px]">
            arrow_forward
          </span>
        </div>
      </div>
    </article>
  );
};
