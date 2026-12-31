import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

const upcomingLinks = [];

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2.5">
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
          <NavLink
            to="/"
            className={({ isActive }) =>
              `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
              }`
            }
          >
            Home
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink
                to="/explore"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                  }`
                }
              >
                Explore
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                  }`
                }
              >
                Profile
              </NavLink>
              <NavLink
                to="/requests"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                  }`
                }
              >
                Requests
              </NavLink>
              <NavLink
                to="/messages"
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-slate-100 hover:text-ink-900'
                  }`}
              >
                Messages
              </NavLink>
            </>
          )}
          {upcomingLinks.map((label) => (
            <span
              key={label}
              title="Coming in a later phase"
              className="cursor-not-allowed rounded-lg px-3.5 py-2 text-sm font-medium text-slate-400"
            >
              {label}
              <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Soon
              </span>
            </span>
          ))}
        </nav>

        {isAuthenticated ? (
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-2 text-sm font-medium text-ink-700 sm:flex">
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
          </div>
        ) : (
          <div className="flex items-center gap-2">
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
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
