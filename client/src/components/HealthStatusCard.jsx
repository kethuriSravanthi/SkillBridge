// A reusable card that shows loading, error, or success states for the health check.
// Props are inputs passed from the parent (HomePage).
function HealthStatusCard({ status, data, error, onRefresh }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink-900">Backend connection</h2>
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-300 hover:text-brand-700"
        >
          Refresh
        </button>
      </div>

      {status === 'loading' && (
        <div className="mt-4 flex items-center gap-3 text-sm text-ink-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          Checking the API and MongoDB...
        </div>
      )}

      {status === 'error' && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <p className="font-semibold">Could not reach the backend</p>
          <p className="mt-1 text-rose-600">{error}</p>
          <p className="mt-2 text-xs text-rose-500">
            Make sure the server is running with <code>npm run dev</code> inside <code>server/</code>.
          </p>
        </div>
      )}

      {status === 'success' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {data?.message}
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-ink-500">API status</dt>
              <dd className="mt-0.5 font-semibold capitalize text-ink-900">{data?.status}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-ink-500">MongoDB</dt>
              <dd className="mt-0.5 font-semibold capitalize text-ink-900">{data?.database}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}

export default HealthStatusCard;
