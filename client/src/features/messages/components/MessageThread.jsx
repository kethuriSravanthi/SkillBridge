import { useEffect, useRef, useState } from 'react';
import Spinner from '../../../components/Spinner.jsx';
import { formatRelativeTime } from '../../../lib/formatDate.js';

function MessageThread({ conversation, currentUserId, loading, sending, onSend, onBack }) {
  const [body, setBody] = useState('');
  const bottomRef = useRef(null);

  // Scroll to the latest message whenever the message count changes.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages?.length]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    await onSend(trimmed);
    setBody('');
  };

  if (loading && !conversation) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
        <Spinner label="Loading conversation..." />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-ink-900">Select a conversation</p>
        <p className="mt-1 text-xs text-ink-500">
          Choose a member on the left to view your messages.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg px-2 py-1 text-sm text-brand-600 md:hidden"
        >
          ← Back
        </button>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-sm font-bold text-brand-700">
          {conversation.partner.name?.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink-900">{conversation.partner.name}</p>
          <p className="truncate text-xs text-ink-500">
            {conversation.partner.headline || conversation.partner.availability}
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
        {conversation.messages.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-500">
            No messages yet — say hello and plan your first skill swap.
          </p>
        )}
        {conversation.messages.map((message) => {
          const isMine = message.sender?.id === currentUserId;
          return (
            <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                  isMine
                    ? 'rounded-br-sm bg-brand-600 text-white'
                    : 'rounded-bl-sm border border-slate-200 bg-white text-ink-900'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    isMine ? 'text-brand-100' : 'text-ink-500'
                  }`}
                >
                  {formatRelativeTime(message.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-slate-100 p-3">
        <input
          type="text"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write a message..."
          maxLength={1000}
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default MessageThread;
