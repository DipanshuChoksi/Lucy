"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/src/context/UserContext';

function NavbarDesktop() {
  const pathname = usePathname();
  const { logout } = useUser();

  const getLinkClasses = (path: string) => {
    const isActive = pathname === path || (path !== '/' && pathname.startsWith(path));
    return `flex items-center gap-xs px-3.5 py-2 transition-all rounded-md cursor-pointer text-button ${
      isActive
        ? 'bg-surface-2 text-ink font-medium border border-hairline'
        : 'text-ink-subtle hover:text-ink hover:bg-surface-1 border border-transparent'
    }`;
  };

  const getIconClasses = (path: string) => {
    const isActive = pathname === path || (path !== '/' && pathname.startsWith(path));
    return `material-symbols-outlined text-[18px] transition-colors ${
      isActive ? 'text-primary' : 'text-ink-subtle group-hover:text-ink'
    }`;
  };

  return (
    <nav className="hidden md:flex fixed left-0 top-0 h-full w-60 flex-col p-4 z-40 bg-canvas border-r border-hairline">
      <div className="mb-8 px-2 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Linear-style logo mark */}
          <div className="w-5 h-5 rounded-[5px] bg-primary flex items-center justify-center shadow-[0_0_12px_rgba(94,106,210,0.35)]">
            <div className="w-2 h-2 rounded-[2px] bg-canvas transform rotate-45" />
          </div>
          <div>
            <h1 className="font-display text-base font-semibold tracking-[-0.3px] text-ink">
              Lucy
            </h1>
          </div>
        </div>
        <span className="text-[11px] font-mono tracking-tight text-ink-tertiary px-1.5 py-0.5 rounded-xs bg-surface-1 border border-hairline">
          v1.0
        </span>
      </div>

      <div className="flex-1 space-y-1">
        <Link className={getLinkClasses('/')} href="/">
          <span className={getIconClasses('/')} data-icon="library_books">library_books</span>
          <span>My Library</span>
        </Link>
        <Link className={getLinkClasses('/reader')} href="/reader">
          <span className={getIconClasses('/reader')} data-icon="menu_book">menu_book</span>
          <span>Reader</span>
        </Link>
        <Link className={getLinkClasses('/settings')} href="/settings">
          <span className={getIconClasses('/settings')} data-icon="settings">settings</span>
          <span>Settings</span>
        </Link>
      </div>

      <div className="mt-auto pt-4 border-t border-hairline">
        <button
          onClick={logout}
          className="flex items-center gap-xs px-3.5 py-2 w-full text-left transition-all rounded-md cursor-pointer text-button text-ink-subtle hover:text-ink hover:bg-surface-1 border border-transparent"
        >
          <span className="material-symbols-outlined text-[18px] text-ink-subtle" data-icon="logout">
            logout
          </span>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default NavbarDesktop;
