import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api.js';
import HealthStatusCard from '../components/HealthStatusCard.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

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
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-brand-700">
              {['Create profile', 'Discover matches', 'Request a swap', 'Message & learn'].map((step) => (
                <span key={step} className="rounded-full bg-white px-3 py-1 ring-1 ring-brand-100">
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
