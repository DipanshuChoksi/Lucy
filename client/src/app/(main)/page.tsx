'use client';

import { useState } from 'react';
import { YoutubeForm } from '@/src/features/youtube/YoutubeForm';
import { useRecentNotes } from '@/src/features/dashboard/hooks/useRecentNotes';
import { RecentNotesHeader } from '@/src/features/dashboard/components/RecentNotesHeader';
import { RecentNotesGrid } from '@/src/features/dashboard/components/RecentNotesGrid';
import { PageHeader } from '@/src/components/ui/PageHeader';

export default function Dashboard() {
  const { recentNotes, loading } = useRecentNotes(3);
  const [showIngestForm, setShowIngestForm] = useState(false);

  return (
    <main className="flex-1 w-full flex flex-col bg-canvas">
      <div className="max-w-[1120px] mx-auto px-6 py-10 w-full flex-1">
        <PageHeader
          eyebrow="Workspace"
          title="My Library"
          description="Ingest YouTube streams and revisit your recent engineering notes."
          action={
            <button
              type="button"
              onClick={() => setShowIngestForm((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                showIngestForm
                  ? 'bg-surface-2 hover:bg-surface-3 border border-hairline text-ink-muted'
                  : 'bg-primary hover:bg-primary-hover text-on-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {showIngestForm ? 'close' : 'add'}
              </span>
              <span>{showIngestForm ? 'Close' : 'Process Video'}</span>
            </button>
          }
        />

        {/* Quick Ingest Section */}
        {showIngestForm && (
          <div className="mb-10">
            <YoutubeForm />
          </div>
        )}

        {/* Recent Notes Header */}
        <RecentNotesHeader />

        {/* Recent Notes Grid */}
        <RecentNotesGrid notes={recentNotes} loading={loading} />
      </div>
    </main>
  );
}
