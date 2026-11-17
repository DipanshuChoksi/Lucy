import Link from 'next/link';

export function RecentNotesHeader() {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-baseline mb-6 gap-2">
      <div>
        <h2 className="text-headline text-ink">Recent Notes</h2>
        <p className="text-body-sm text-ink-subtle mt-1">
          Your processed engineering knowledge and vault syncs
        </p>
      </div>
      <Link
        href="/reader"
        className="text-button text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
      >
        <span>View all</span>
        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
      </Link>
    </div>
  );
}
