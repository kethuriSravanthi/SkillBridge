import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { fetchMyProfile } from '../features/profile/profileApi.js';

// Phase 2–3 dashboard: shows account info and a profile summary.
// Phase 6 will expand this into the full activity dashboard.
function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchMyProfile();
        setProfile(response.data.data.user);
      } catch {
        // Keep the page usable even if the profile call fails.
      }
    };
    load();
  }, []);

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
          <h2 className="text-base font-semibold text-brand-800">Your profile</h2>
          {profile ? (
            <>
              <p className="mt-2 text-sm font-medium text-ink-900">
                {profile.headline || 'Add a headline to introduce yourself'}
              </p>
              <p className="mt-2 text-sm text-ink-700">
                <span className="font-semibold text-brand-700">
                  {profile.skillsOffered?.length || 0}
                </span>{' '}
                skills offered ·{' '}
                <span className="font-semibold text-accent-600">
                  {profile.skillsWanted?.length || 0}
                </span>{' '}
                skills wanted
              </p>
              <Link
                to="/profile"
                className="mt-4 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                View / edit profile
              </Link>
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-500">Loading your profile...</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
