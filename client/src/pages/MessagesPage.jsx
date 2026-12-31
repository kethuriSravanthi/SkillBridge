import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import ConversationList from '../features/messages/components/ConversationList.jsx';
import MessageThread from '../features/messages/components/MessageThread.jsx';
import {
  fetchConversation,
  fetchConversations,
  sendMessage,
} from '../features/messages/messageApi.js';
import { fetchUserProfile } from '../features/profile/profileApi.js';

// Poll interval in ms — simple alternative to WebSockets for this assignment.
const POLL_INTERVAL = 5000;

function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const partnerFromUrl = searchParams.get('user') || '';

  const [conversations, setConversations] = useState([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState(partnerFromUrl);
  const [conversation, setConversation] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    try {
      const response = await fetchConversations();
      setConversations(response.data.data.conversations);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not load conversations');
    } finally {
      setLoadingList(false);
    }
  }, []);

  // If a partner was passed via ?user=<id>, open a thread with them even before
  // the first message is sent (the conversation list only has existing threads).
  useEffect(() => {
    if (!partnerFromUrl) return;
    let active = true;
    const loadPartner = async () => {
      try {
        const response = await fetchUserProfile(partnerFromUrl);
        if (active) {
          setConversation((previous) =>
            previous?.partner?.id === partnerFromUrl && previous.messages.length > 0
              ? previous
              : { partner: response.data.data.user, messages: [] }
          );
        }
      } catch {
        // Invalid partner ID — the thread request will surface any error.
      }
    };
    loadPartner();
    return () => {
      active = false;
    };
  }, [partnerFromUrl]);

  useEffect(() => {
    loadConversations();
    // Refresh periodically so new threads and unread counts appear.
    const timer = setInterval(loadConversations, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [loadConversations]);

  const loadThread = useCallback(async (partnerId) => {
    if (!partnerId) {
      setConversation(null);
      return;
    }
    setLoadingThread(true);
    try {
      const response = await fetchConversation(partnerId);
      setConversation(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not load conversation');
    } finally {
      setLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    loadThread(selectedPartnerId);
    if (!selectedPartnerId) return;
    const timer = setInterval(() => loadThread(selectedPartnerId), POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [selectedPartnerId, loadThread]);

  const handleSelect = (partnerId) => {
    setSelectedPartnerId(partnerId);
    setSearchParams({ user: partnerId }, { replace: true });
  };

  const handleBack = () => {
    setSelectedPartnerId('');
    setConversation(null);
    setSearchParams({}, { replace: true });
  };

  const handleSend = async (body) => {
    if (!selectedPartnerId) return;
    setSending(true);
    try {
      await sendMessage({ receiver: selectedPartnerId, body });
      await Promise.all([loadThread(selectedPartnerId), loadConversations()]);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Connect
        </span>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-900">Messages</h1>
        <p className="mt-1 text-sm text-ink-500">
          Coordinate your skill swaps. New messages appear automatically every 5 seconds.
        </p>
      </div>

      {error && <div className="mb-5"><Alert message={error} /></div>}

      <div className="grid gap-5 md:grid-cols-[320px_1fr]">
        <aside className={selectedPartnerId ? 'hidden md:block' : 'block'}>
          {loadingList && conversations.length === 0 ? (
            <Spinner label="Loading conversations..." />
          ) : (
            <ConversationList
              conversations={conversations}
              selectedId={selectedPartnerId}
              onSelect={handleSelect}
            />
          )}
        </aside>

        <section className={selectedPartnerId ? 'block' : 'hidden md:block'}>
          <MessageThread
            conversation={conversation}
            currentUserId={user?.id}
            loading={loadingThread}
            sending={sending}
            onSend={handleSend}
            onBack={handleBack}
          />
        </section>
      </div>
    </div>
  );
}

export default MessagesPage;
