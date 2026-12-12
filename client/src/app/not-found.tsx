import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-canvas text-ink p-4">
      <div className="w-full max-w-[420px] bg-surface-1 border border-hairline rounded-lg p-8 text-center">
        <p className="text-caption font-medium text-primary uppercase tracking-wider mb-2">
          404
        </p>
        <h1 className="text-headline text-ink mb-2">Page not found</h1>
        <p className="text-body-sm text-ink-muted mb-6">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover active:bg-primary-focus text-on-primary text-button px-4 py-2 rounded-md transition-colors"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
