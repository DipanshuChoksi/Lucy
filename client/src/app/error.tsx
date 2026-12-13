'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-canvas text-ink p-4">
      <div className="w-full max-w-105 bg-surface-1 border border-hairline rounded-lg p-8 text-center">
        <p className="text-caption font-medium text-red-400 uppercase tracking-wider mb-2">
          Error
        </p>
        <h1 className="text-headline text-ink mb-2">Something went wrong</h1>
        <p className="text-body-sm text-ink-muted mb-6">
          An unexpected error occurred. You can try again or return home.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary text-button px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted text-button px-4 py-2 rounded-md transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
