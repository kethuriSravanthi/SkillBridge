import { formatRelativeTime } from '../../../lib/formatDate.js';

function ConversationList({ conversations, selectedId, onSelect }) {
  if (conversations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-ink-900">No conversations yet</p>
        <p className="mt-1 text-xs text-ink-500">
          Open a member's profile or an accepted exchange to send the first message.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {conversations.map((item) => (
        <li key={item.partner.id}>
          <button
            type="button"
            onClick={() => onSelect(item.partner.id)}
            className={`flex w-full items-start gap-3 p-4 text-left transition ${
              selectedId === item.partner.id ? 'bg-brand-50' : 'hover:bg-slate-50'
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700">
              {item.partner.name?.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-ink-900">
                  {item.partner.name}
                </span>
                <span className="shrink-0 text-[11px] text-ink-500">
                  {formatRelativeTime(item.lastMessage.createdAt)}
                </span>
              </span>
              <span className="mt-0.5 flex items-center justify-between gap-2">
                <span className="truncate text-xs text-ink-500">{item.lastMessage.body}</span>
                {item.unreadCount > 0 && (
                  <span className="shrink-0 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.unreadCount}
                  </span>
                )}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default ConversationList;
