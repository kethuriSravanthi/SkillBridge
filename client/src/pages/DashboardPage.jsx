import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import SkillBadge from '../components/SkillBadge.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { fetchDashboard } from '../features/dashboard/dashboardApi.js';
import RequestCard from '../features/exchanges/components/RequestCard.jsx';
import { respondToRequest } from '../features/exchanges/exchangeApi.js';
import { formatRelativeTime } from '../lib/formatDate.js';

// Full activity dashboard: profile summary, stats, pending requests,
// accepted exchanges, and a recent-activity timeline.
function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchDashboard();
      setDashboard(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleRespond = async (exchangeId, action) => {
    setBusyId(exchangeId);
    setNotice('');
    try {
      const response = await respondToRequest(exchangeId, action);
      setNotice(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not update request');
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Spinner label="Loading your dashboard..." />
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Alert message={error} />
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const { stats, pendingRequests, acceptedExchanges, recentActivities } = dashboard;
  const profile = dashboard.user;

  const statCards = [
    { label: 'Skills offered', value: stats.skillsOffered, tone: 'text-brand-700' },
    { label: 'Skills wanted', value: stats.skillsWanted, tone: 'text-accent-600' },
    { label: 'Pending received', value: stats.pendingReceived, tone: 'text-amber-600' },
    { label: 'Accepted exchanges', value: stats.acceptedExchanges, tone: 'text-emerald-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
            Your workspace
          </span>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-900">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {profile?.headline || 'Add a headline so members know what you teach and learn'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/profile"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            Edit profile
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-rose-300 hover:text-rose-600"
          >
            Log out
          </button>
        </div>
      </div>

      {notice && <div className="mt-5"><Alert type="success" message={notice} /></div>}
      {error && <div className="mt-5"><Alert message={error} /></div>}

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-ink-500">{card.label}</p>
            <p className={`mt-2 text-3xl font-bold ${card.tone}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">Skills I offer</h2>
            <Link to="/profile" className="text-xs font-semibold text-brand-600">Manage</Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile?.skillsOffered?.length > 0 ? (
              profile.skillsOffered.map((skill) => (
                <SkillBadge key={`o-${skill.name}-${skill.level}`} {...skill} />
              ))
            ) : (
              <p className="text-sm text-ink-500">No skills offered yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">Skills I want to learn</h2>
            <Link to="/profile" className="text-xs font-semibold text-brand-600">Manage</Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile?.skillsWanted?.length > 0 ? (
              profile.skillsWanted.map((skill) => (
                <SkillBadge key={`w-${skill.name}-${skill.level}`} {...skill} tone="wanted" />
              ))
            ) : (
              <p className="text-sm text-ink-500">No skills wanted yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">Pending requests</h2>
            <Link to="/requests" className="text-xs font-semibold text-brand-600">View all</Link>
          </div>
          {pendingRequests.length > 0 ? (
            <div className="mt-4 space-y-4">
              {pendingRequests.map((exchange) => (
                <RequestCard
                  key={exchange.id}
                  exchange={exchange}
                  view="received"
                  busy={busyId === exchange.id}
                  onRespond={handleRespond}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-ink-500">
              No pending requests right now.
            </p>
          )}
        </section>

        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-ink-900">Accepted exchanges</h2>
            {acceptedExchanges.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {acceptedExchanges.map((exchange) => {
                  // Populated users are serialised with "id" (not "_id") by Mongoose toJSON.
                  const partner = exchange.sender.id === profile.id
                    ? exchange.receiver
                    : exchange.sender;
                  return (
                    <li key={exchange.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink-900">{partner?.name}</p>
                        <p className="truncate text-xs text-ink-500">
                          {exchange.skillOffered} ⇄ {exchange.skillWanted}
                        </p>
                      </div>
                      <Link
                        to={`/messages?user=${partner?.id}`}
                        className="shrink-0 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                      >
                        Message
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-ink-500">
                No accepted exchanges yet. Explore members to start one.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-ink-900">Recent activity</h2>
            <ul className="mt-4 space-y-3">
              {recentActivities.map((activity, index) => (
                <li key={`${activity.type}-${index}`} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <div>
                    <p className="text-ink-700">{activity.message}</p>
                    <p className="text-xs text-ink-500">{formatRelativeTime(activity.timestamp)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;
