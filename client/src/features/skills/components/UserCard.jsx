import { Link } from 'react-router-dom';
import SkillBadge from '../../../components/SkillBadge.jsx';

// Reusable discovery card. `onRequestExchange` is optional and wired up in Phase 5.
function UserCard({ user, onRequestExchange }) {
  const match = user.match;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-base font-bold text-brand-700">
          {user.name?.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-bold text-ink-900">{user.name}</h3>
            {match?.isComplementary && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                Great match
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs font-medium text-brand-700">
            {user.headline || 'SkillBridge member'}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-ink-500">
            {user.location && <span className="rounded bg-slate-100 px-2 py-0.5">{user.location}</span>}
            <span className="rounded bg-brand-50 px-2 py-0.5 font-medium text-brand-700">
              {user.availability}
            </span>
          </div>
        </div>
      </div>

      {match?.isComplementary && (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          Teaches you <strong>{match.canTeachMe.join(', ')}</strong> · Learns{' '}
          <strong>{match.wantToLearnFromMe.join(', ')}</strong>
        </p>
      )}

      <div className="mt-4 space-y-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Offers</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {user.skillsOffered?.length > 0 ? (
              user.skillsOffered.map((skill) => (
                <SkillBadge key={`o-${skill.name}-${skill.level}`} {...skill} />
              ))
            ) : (
              <span className="text-xs text-ink-500">No skills listed</span>
            )}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Wants to learn</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {user.skillsWanted?.length > 0 ? (
              user.skillsWanted.map((skill) => (
                <SkillBadge key={`w-${skill.name}-${skill.level}`} {...skill} tone="wanted" />
              ))
            ) : (
              <span className="text-xs text-ink-500">No skills listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-slate-100">
        <Link
          to={`/users/${user.id}`}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-700"
        >
          View profile
        </Link>
        {onRequestExchange && (
          <button
            type="button"
            onClick={() => onRequestExchange(user)}
            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            Request exchange
          </button>
        )}
      </div>
    </article>
  );
}

export default UserCard;
