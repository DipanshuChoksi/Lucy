import Link from 'next/link';

export function RecentNotesHeader() {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 pb-2 gap-2">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          Recent Notes
        </h2>
      </div>
      <Link
        href="/reader"
        className="group text-sm font-medium text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"
      >
        <span>View all</span>
        <span className="material-symbols-outlined text-[16px] group-hover:translate-x-0.5 transition-transform duration-150">
          arrow_forward
        </span>
      </Link>
    </div>
  );
}
