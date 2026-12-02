"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/src/context/UserContext';

const NAV_ITEMS = [
  { href: '/', label: 'My Library', icon: 'library_books' },
  { href: '/reader', label: 'Reader', icon: 'menu_book' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
];

function NavbarDesktop() {
  const pathname = usePathname();
  const { logout } = useUser();

  const isActive = (path: string) =>
    pathname === path || (path !== '/' && pathname.startsWith(path));

  return (
    <nav className="hidden md:flex fixed left-0 top-0 z-40 h-full w-[76px] lg:w-60 flex-col bg-canvas border-r border-hairline">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-center gap-3 border-b border-hairline px-4 lg:justify-start lg:px-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/30 shadow-[0_0_20px_rgba(94,106,210,0.25)]">
          <div className="grid h-5 w-5 place-items-center rounded-[6px] bg-primary shadow-[0_0_12px_rgba(94,106,210,0.45)]">
            <div className="h-2 w-2 rotate-45 rounded-[2px] bg-canvas" />
          </div>
        </div>
        <div className="hidden min-w-0 flex-1 lg:block">
          <h1 className="font-display text-base font-semibold leading-none tracking-[-0.3px] text-ink">
            Lucy
          </h1>
          <p className="mt-1 text-[11px] font-mono leading-none text-ink-tertiary">
            v1.0
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 py-5">
        <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-tertiary lg:block">
          Workspace
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ href, label, icon }) => {
            const active = isActive(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex items-center justify-center gap-3 rounded-lg border px-3 py-2.5 text-button outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary-focus/60 lg:justify-start ${
                    active
                      ? 'border-hairline bg-surface-1 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                      : 'border-transparent text-ink-subtle hover:bg-surface-1/70 hover:text-ink'
                  }`}
                >
                  <span
                    className={`absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-primary transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span
                    className={`material-symbols-outlined shrink-0 text-[20px] transition-colors ${
                      active ? 'text-primary' : 'text-ink-tertiary group-hover:text-ink'
                    }`}
                    style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {icon}
                  </span>
                  <span className="hidden truncate lg:block">{label}</span>
                  <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-hairline bg-surface-3 px-2.5 py-1.5 text-[12px] font-medium text-ink opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:hidden">
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-hairline p-3">
        <button
          onClick={logout}
          className="group relative flex w-full items-center justify-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left text-button text-ink-subtle outline-none transition-all duration-200 hover:bg-surface-1/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/60 lg:justify-start"
        >
          <span className="material-symbols-outlined shrink-0 text-[20px] text-ink-tertiary transition-colors group-hover:text-ink">
            logout
          </span>
          <span className="hidden truncate lg:block">Logout</span>
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-hairline bg-surface-3 px-2.5 py-1.5 text-[12px] font-medium text-ink opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:hidden">
            Logout
          </span>
        </button>
      </div>
    </nav>
  );
}

export default NavbarDesktop;
