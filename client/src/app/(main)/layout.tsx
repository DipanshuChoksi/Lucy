import React from 'react';
import NavbarDesktop from '../../components/ui/navbar-desktop';
import NavbarMobile from '../../components/ui/navbar-mobile';
import { UserProvider } from '@/src/context/UserContext';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      <div className="bg-canvas text-ink min-h-screen flex flex-col md:flex-row antialiased">
        {/* SideNavBar (Desktop) */}
        <NavbarDesktop />
        {/* TopAppBar (Mobile) */}
        <NavbarMobile />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col md:pl-[76px] lg:pl-60">
          {children}
        </div>
      </div>
    </UserProvider>
  );
}
