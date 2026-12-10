import React from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  badge?: React.ReactNode;
  action?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  action,
}: PageHeaderProps) {
  return (
    <header className="mb-5 pb-4 sm:mb-8 sm:pb-6 border-b border-hairline/70 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3 sm:gap-5">
      <div className="min-w-0">
        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] text-primary/90 block mb-0.5 sm:mb-1.5">
          {eyebrow}
        </span>
        <div className="flex items-center gap-2.5 sm:gap-3">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink truncate">
            {title}
          </h1>
          {badge}
        </div>
        {/* <p className="hidden sm:block text-sm text-ink-subtle mt-1">
          {description}
        </p> */}
      </div>
      {action && <div className="w-full sm:w-auto shrink-0">{action}</div>}
    </header>
  );
}
