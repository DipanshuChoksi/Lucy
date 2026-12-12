'use client';

import React from 'react';
import NavbarDesktop from '../../components/ui/navbar-desktop';
import NavbarMobile from '../../components/ui/navbar-mobile';
import { UserProvider, useUser } from '@/src/context/UserContext';
import { DashboardFooter } from '@/src/features/dashboard/components/DashboardFooter';

function MainGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();

  if (loading || !user) {
    return null;
  }

  return <>{children}</>;
}

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      <MainGuard>
        <div className="bg-canvas text-ink min-h-screen flex flex-col md:flex-row antialiased">
          {/* SideNavBar (Desktop) */}
          <NavbarDesktop />
          {/* TopAppBar (Mobile) */}
          <NavbarMobile />
          <div className="flex min-h-screen min-w-0 flex-1 flex-col md:pl-19 lg:pl-60">
            <div className="flex-1 flex flex-col">{children}</div>
            <DashboardFooter />
          </div>
        </div>
      </MainGuard>
    </UserProvider>
  );
}
