import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api.js';
import HealthStatusCard from '../components/HealthStatusCard.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

// Each step is a real link. Guests clicking a protected page are sent to /login
// and returned to their chosen step after signing in (see ProtectedRoute).
const journeySteps = [
  { step: '01', label: 'Create profile', hint: 'Add skills you offer and want', to: '/profile' },
  { step: '02', label: 'Discover matches', hint: 'Find complementary members', to: '/explore' },
  { step: '03', label: 'Request a swap', hint: 'Send and accept requests', to: '/requests' },
  { step: '04', label: 'Message & learn', hint: 'Chat to plan your sessions', to: '/messages' },
];

function HomePage() {
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState('loading');
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  // useCallback keeps the same function reference between renders.
  const fetchHealth = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      // api.get('/health') → GET /api/health → Vite proxy → Express → response
      const response = await api.get('/health');
      setHealth(response.data.data);
      setStatus('success');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unknown error');
      setStatus('error');
    }
  }, []);

  // useEffect runs after the page appears in the browser.
  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <section>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            <span className="h-2 w-2 rounded-full bg-accent-500" />
            Peer-to-peer skill exchange
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">
            Trade what you know.{' '}
            <span className="text-brand-600">Learn what you love.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-700">
            SkillBridge connects people who want to swap skills without money. Teach a skill you
            have mastered, discover someone who needs it, and learn something new in return.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              {isAuthenticated ? 'Go to dashboard' : 'Create your free account'}
            </Link>
            <button
              type="button"
              onClick={fetchHealth}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-ink-900 shadow-sm transition hover:border-brand-400 hover:text-brand-700"
            >
              Test backend
            </button>
          </div>
        </section>

        <div className="space-y-5">
          <HealthStatusCard
            status={status}
            data={health}
            error={error}
            onRefresh={fetchHealth}
          />

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-brand-700">
              How an exchange works
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-4 shadow-xs ring-1 ring-slate-100">
                <p className="text-xs font-medium text-ink-500">User A offers</p>
                <p className="mt-1 text-sm font-bold text-ink-900">Python</p>
                <p className="mt-2 text-xs text-ink-500">Wants to learn</p>
                <p className="mt-0.5 text-sm font-semibold text-accent-600">UI/UX Design</p>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-xs ring-1 ring-slate-100">
                <p className="text-xs font-medium text-ink-500">User B offers</p>
                <p className="mt-1 text-sm font-bold text-ink-900">UI/UX Design</p>
                <p className="mt-2 text-xs text-ink-500">Wants to learn</p>
                <p className="mt-0.5 text-sm font-semibold text-accent-600">Python</p>
              </div>
            </div>
            <p className="mt-4 text-xs text-ink-500">
              A complementary match — discover each other, send a swap request, and chat to plan your sessions.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {journeySteps.map(({ step, label, hint, to }) => (
                <Link
                  key={step}
                  to={to}
                  className="group flex items-center gap-3 rounded-xl bg-white p-3 shadow-xs ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:ring-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700 group-hover:bg-brand-600 group-hover:text-white">
                    {step}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-900 group-hover:text-brand-700">
                      {label}
                    </span>
                    <span className="block truncate text-xs text-ink-500">{hint}</span>
                  </span>
                  <span aria-hidden="true" className="text-brand-400 group-hover:text-brand-700">
                    →
                  </span>
                </Link>
              ))}
            </div>
            {!isAuthenticated && (
              <p className="mt-3 text-xs text-ink-500">
                Sign in when prompted and we will take you straight to the step you chose.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
