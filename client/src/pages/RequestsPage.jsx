import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import RequestCard from '../features/exchanges/components/RequestCard.jsx';
import {
  fetchReceivedRequests,
  fetchSentRequests,
  respondToRequest,
} from '../features/exchanges/exchangeApi.js';

function RequestsPage() {
  const [tab, setTab] = useState('received');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [receivedResponse, sentResponse] = await Promise.all([
        fetchReceivedRequests(),
        fetchSentRequests(),
      ]);
      setReceived(receivedResponse.data.data.exchanges);
      setSent(sentResponse.data.data.exchanges);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not load requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleRespond = async (exchangeId, action) => {
    setBusyId(exchangeId);
    setNotice('');
    try {
      const response = await respondToRequest(exchangeId, action);
      setNotice(response.data.message);
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not update request');
    } finally {
      setBusyId('');
    }
  };

  const list = tab === 'received' ? received : sent;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Exchanges
        </span>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-900">Skill exchange requests</h1>
        <p className="mt-1 text-sm text-ink-500">
          Accept or reject incoming requests and track the ones you have sent.
        </p>
      </div>

      {notice && (
        <div className="mb-5">
          <Alert type="success" message={notice} />
        </div>
      )}
      {error && (
        <div className="mb-5">
          <Alert message={error} />
        </div>
      )}

      <div className="mb-6 inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {[
          { key: 'received', label: `Received (${received.length})` },
          { key: 'sent', label: `Sent (${sent.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === item.key
                ? 'bg-brand-600 text-white'
                : 'text-ink-500 hover:text-ink-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <Spinner label="Loading requests..." />}

      {!loading && list.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-ink-900">
            {tab === 'received' ? 'No received requests yet' : 'No sent requests yet'}
          </p>
          <p className="mt-1 text-sm text-ink-500">
            {tab === 'received'
              ? 'When someone wants to swap skills with you, their request will appear here.'
              : 'Explore members and send your first exchange request.'}
          </p>
        </div>
      )}

      {!loading && list.length > 0 && (
        <div className="space-y-4">
          {list.map((exchange) => (
            <RequestCard
              key={exchange.id}
              exchange={exchange}
              view={tab}
              busy={busyId === exchange.id}
              onRespond={handleRespond}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default RequestsPage;
