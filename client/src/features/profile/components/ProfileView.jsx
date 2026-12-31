import { Link } from 'react-router-dom';
import SkillBadge from '../../../components/SkillBadge.jsx';

function SkillSection({ title, subtitle, skills, tone, emptyText, onManage }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <button
        type="button"
        onClick={onManage}
        className="group flex w-full items-start justify-between gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
        aria-label={`${onManage ? 'Manage' : ''} ${title}`}
      >
        <span>
          <span className="block text-base font-semibold text-ink-900 group-hover:text-brand-700">
            {title}
          </span>
          <span className="mt-0.5 block text-xs text-ink-500">{subtitle}</span>
        </span>
        {onManage && (
          <span className="shrink-0 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
            {skills.length > 0 ? 'Manage →' : '+ Add skill'}
          </span>
        )}
      </button>
      {skills.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <SkillBadge
              key={`${skill.name}-${skill.level}`}
              name={skill.name}
              level={skill.level}
              tone={tone}
            />
          ))}
        </div>
      ) : onManage ? (
        <button
          type="button"
          onClick={onManage}
          className="mt-4 w-full rounded-xl border border-dashed border-brand-200 bg-slate-50 p-4 text-left text-sm text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
        >
          {emptyText}
        </button>
      ) : (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-ink-500">{emptyText}</p>
      )}
    </div>
  );
}

// Read-only profile display used for both your own profile and other members' profiles.
function ProfileView({ user, isOwnProfile = false, onEdit, onManageSkills, onRequestExchange, onMessage }) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold text-white">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink-900">{user?.name}</h1>
              <p className="mt-0.5 text-sm font-medium text-brand-700">
                {user?.headline || 'SkillBridge member'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-500">
                {user?.location && (
                  <span className="rounded-full bg-slate-100 px-3 py-1">{user.location}</span>
                )}
                <span className="rounded-full bg-brand-50 px-3 py-1 font-medium text-brand-700">
                  {user?.availability || 'Flexible'}
                </span>
              </div>
            </div>
          </div>
          {isOwnProfile ? (
            <button
              type="button"
              onClick={onEdit}
              className="self-start rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              Edit profile
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              {onMessage && (
                <Link
                  to={`/messages?user=${user?.id}`}
                  className="self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-700"
                >
                  Message
                </Link>
              )}
              {onRequestExchange && (
                <button
                  type="button"
                  onClick={onRequestExchange}
                  className="self-start rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  Request exchange
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h2 className="text-sm font-semibold text-ink-900">About</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            {user?.bio || (isOwnProfile ? 'Tell other members about yourself and your learning goals.' : 'This member has not written a bio yet.')}
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <SkillSection
          title="Skills I offer"
          subtitle="Skills this member can teach"
          skills={user?.skillsOffered || []}
          tone="offered"
          emptyText={isOwnProfile ? 'Add skills you can teach so others can find you.' : 'No skills offered yet.'}
          onManage={isOwnProfile ? () => onManageSkills?.('offered') : null}
        />
        <SkillSection
          title="Skills I want to learn"
          subtitle="Skills this member would like to swap for"
          skills={user?.skillsWanted || []}
          tone="wanted"
          emptyText={isOwnProfile ? 'Add skills you want to learn to find complementary matches.' : 'No skills wanted yet.'}
          onManage={isOwnProfile ? () => onManageSkills?.('wanted') : null}
        />
      </div>
    </div>
  );
}

export default ProfileView;
