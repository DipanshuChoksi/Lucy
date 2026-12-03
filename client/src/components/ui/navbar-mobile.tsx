"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useUser } from '@/src/context/UserContext';

function NavbarMobile() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useUser();

  if (pathname.startsWith('/reader/') && pathname !== '/reader') {
    return null;
  }

  const getLinkClasses = (path: string) => {
    const isActive = pathname === path || (path !== '/' && pathname.startsWith(path));
    return `text-button transition-colors cursor-pointer block py-2 px-3 rounded-md ${
      isActive
        ? 'bg-surface-2 text-ink font-medium border border-hairline'
        : 'text-ink-subtle hover:text-ink hover:bg-surface-1'
    }`;
  };

  return (
    <header className="md:hidden w-full bg-canvas border-b border-hairline sticky top-0 z-40">
      <div className="flex justify-between items-center px-4 h-14">
        <div className="flex items-center justify-between w-full">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-ink-subtle hover:text-ink flex items-center justify-center w-8 h-8 rounded-md hover:bg-surface-1 transition-colors"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-[20px]">
              {isOpen ? 'close' : 'menu'}
            </span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-[4px] bg-primary flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-[1px] bg-canvas transform rotate-45" />
            </div>
            <h1 className="font-display text-base font-semibold tracking-[-0.3px] text-ink mr-5">
              Lucy
            </h1>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="px-4 pb-4 flex flex-col gap-1 border-t border-hairline pt-2 bg-canvas absolute w-full shadow-2xl">
          <Link onClick={() => setIsOpen(false)} className={getLinkClasses('/')} href="/">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">library_books</span>
              My Library
            </div>
          </Link>
          <Link onClick={() => setIsOpen(false)} className={getLinkClasses('/reader')} href="/reader">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">menu_book</span>
              Reader
            </div>
          </Link>
          <Link onClick={() => setIsOpen(false)} className={getLinkClasses('/settings')} href="/settings">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px]">settings</span>
              Settings
            </div>
          </Link>
          <div className="mt-2 border-t border-hairline pt-2">
            <button
              onClick={() => {
                setIsOpen(false);
                logout();
              }}
              className="text-button transition-colors cursor-pointer w-full text-left flex items-center gap-2.5 py-2 px-3 rounded-md text-ink-subtle hover:text-ink hover:bg-surface-1"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default NavbarMobile;
