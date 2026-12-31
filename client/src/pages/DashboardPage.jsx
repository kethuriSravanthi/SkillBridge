import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

// Phase 2 placeholder dashboard: proves protected-route access and logout work.
// Phase 6 will expand this into the full activity dashboard.
function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Your workspace
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-ink-500">Signed in as {user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-rose-300 hover:text-rose-600"
        >
          Log out
        </button>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-900">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-ink-500">Name</dt>
              <dd className="font-medium text-ink-900">{user?.name}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
              <dt className="text-ink-500">Email</dt>
              <dd className="font-medium text-ink-900">{user?.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-500">Member since</dt>
              <dd className="font-medium text-ink-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-brand-800">What comes next</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            Your account and JWT authentication are ready. Next phases will add your profile and
            skills, discovery, exchange requests, the full dashboard, and messaging.
          </p>
          <p className="mt-4 text-xs text-ink-500">
            This page is protected — try visiting <code>/dashboard</code> after logging out to see
            the guard redirect you to <code>/login</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
