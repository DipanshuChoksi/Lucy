'use client';

import { YoutubeForm } from '@/src/features/youtube/YoutubeForm';
import { useRecentNotes } from '@/src/features/dashboard/hooks/useRecentNotes';
import { RecentNotesHeader } from '@/src/features/dashboard/components/RecentNotesHeader';
import { RecentNotesGrid } from '@/src/features/dashboard/components/RecentNotesGrid';
import { DashboardFooter } from '@/src/features/dashboard/components/DashboardFooter';

export default function Dashboard() {
  const { recentNotes, loading } = useRecentNotes(3);

  return (
    <main className="flex-1 md:ml-60 w-full flex flex-col min-h-screen bg-canvas">
      <div className="max-w-[1120px] mx-auto px-6 py-10 w-full flex-1">
        {/* Quick Ingest Section */}
        <div className="mb-10">
          <YoutubeForm />
        </div>

        {/* Recent Notes Header */}
        <RecentNotesHeader />

        {/* Recent Notes Grid */}
        <RecentNotesGrid notes={recentNotes} loading={loading} />
      </div>

      {/* Footer */}
      <DashboardFooter />
    </main>
  );
}
