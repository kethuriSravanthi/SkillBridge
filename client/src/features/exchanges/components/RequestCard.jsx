import { Link } from 'react-router-dom';

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

// Displays one exchange request in either the Sent or Received list.
function RequestCard({ exchange, view, onRespond, busy = false }) {
  const otherUser = view === 'sent' ? exchange.receiver : exchange.sender;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700">
            {otherUser?.name?.charAt(0).toUpperCase()}
          </span>
          <div>
            <Link
              to={`/users/${otherUser?.id}`}
              className="text-sm font-bold text-ink-900 hover:text-brand-700"
            >
              {otherUser?.name || 'Member'}
            </Link>
            <p className="text-xs text-ink-500">
              {view === 'sent' ? 'You sent a request' : 'Sent you a request'} ·{' '}
              {new Date(exchange.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            statusStyles[exchange.status] || statusStyles.pending
          }`}
        >
          {exchange.status}
        </span>
      </div>

      <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3.5 text-sm sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
            {view === 'sent' ? 'You offer' : 'They offer'}
          </p>
          <p className="mt-0.5 font-semibold text-brand-700">{exchange.skillOffered}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
            {view === 'sent' ? 'You want to learn' : 'They want to learn'}
          </p>
          <p className="mt-0.5 font-semibold text-accent-600">{exchange.skillWanted}</p>
        </div>
      </div>

      {exchange.message && (
        <p className="mt-3 text-sm text-ink-700">
          <span className="font-medium text-ink-900">Message:</span> {exchange.message}
        </p>
      )}

      {view === 'received' && exchange.status === 'pending' && onRespond && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => onRespond(exchange.id, 'accept')}
            className="rounded-lg bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRespond(exchange.id, 'reject')}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-ink-700 transition hover:border-rose-300 hover:text-rose-600 disabled:opacity-60"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default RequestCard;
