import type { PropsWithChildren } from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Clapperboard, Home, LayoutDashboard, LogOut, MonitorPlay } from 'lucide-react';

import { useAuth } from '../../features/auth/AuthContext';

const links = [
  { href: '/', label: 'Home', Icon: Home },
  { href: '/movies', label: 'Movies', Icon: Clapperboard },
  { href: '/tv', label: 'TV Shows', Icon: MonitorPlay },
  { href: '/books', label: 'Books', Icon: BookOpen },
  { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
];

export function AppShell({ children }: PropsWithChildren) {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-archive-ink text-archive-cocoa">
      <header className="sticky top-0 z-40 border-b border-pink-200/70 bg-white/75 shadow-sm shadow-pink-100/70 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <NavLink to="/" className="font-display text-2xl text-archive-cocoa">
            Our Archive
          </NavLink>
          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) =>
                  [
                    'rounded-full px-4 py-2 text-sm transition',
                    isActive
                      ? 'bg-archive-blush text-archive-cocoa shadow-sm'
                      : 'text-archive-cocoa/70 hover:bg-pink-50 hover:text-archive-cocoa',
                  ].join(' ')
                }
              >
                <link.Icon className="mr-2 inline h-4 w-4" aria-hidden="true" />
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="hidden text-sm text-archive-cocoa/65 lg:inline">{user?.name}</span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/70 px-4 py-2 text-sm text-archive-cocoa transition hover:bg-pink-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                className="rounded-full border border-pink-200 bg-white/70 px-4 py-2 text-sm text-archive-cocoa transition hover:bg-pink-50"
              >
                Login
              </NavLink>
            )}
          </div>
        </nav>
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-6 pb-3 lg:hidden">
          {links.map((link) => (
            <NavLink
              key={`mobile-${link.href}`}
              to={link.href}
              className={({ isActive }) =>
                [
                  'inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm transition',
                  isActive ? 'bg-archive-blush text-archive-cocoa' : 'text-archive-cocoa/70 hover:bg-pink-50',
                ].join(' ')
              }
            >
              <link.Icon className="h-4 w-4" aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
