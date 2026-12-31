import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

// Shared link list used by both desktop and mobile menus.
const appLinks = [
  { to: '/', label: 'Home', authOnly: false },
  { to: '/explore', label: 'Explore', authOnly: true },
  { to: '/dashboard', label: 'Dashboard', authOnly: true },
  { to: '/profile', label: 'Profile', authOnly: true },
  { to: '/requests', label: 'Requests', authOnly: true },
  { to: '/messages', label: 'Messages', authOnly: true },
];

const linkClass =
  'rounded-lg px-3.5 py-2 text-sm font-medium transition ' +
  'aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700 ' +
  'text-ink-500 hover:bg-slate-100 hover:text-ink-900';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleLinks = appLinks.filter((link) => !link.authOnly || isAuthenticated);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <NavLink to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
              <path
                d="M3 15h18M5 15V9m14 6V9M3 9c3 0 4.5 3 9 3s6-3 9-3"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-ink-900">
            Skill<span className="text-brand-600">Bridge</span>
          </span>
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {visibleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <span className="items-center gap-2 text-sm font-medium text-ink-700 sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-ink-700 transition hover:border-rose-300 hover:text-rose-600"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-700 transition hover:bg-slate-100"
              >
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Get started
              </NavLink>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-ink-700 md:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
            {menuOpen ? (
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-nav" className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-medium text-ink-700">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                  {user?.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-ink-700"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <NavLink
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-center text-sm font-semibold text-ink-700"
                >
                  Sign in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-brand-600 px-3.5 py-2 text-center text-sm font-semibold text-white"
                >
                  Get started
                </NavLink>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
