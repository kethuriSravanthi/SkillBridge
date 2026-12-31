import { useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import RequestExchangeModal from '../features/exchanges/components/RequestExchangeModal.jsx';
import DiscoveryFilters from '../features/skills/components/DiscoveryFilters.jsx';
import UserCard from '../features/skills/components/UserCard.jsx';
import { fetchUsers } from '../features/skills/discoveryApi.js';

const initialFilters = {
  search: '',
  skill: '',
  level: '',
  availability: '',
  complementaryOnly: false,
};

function ExplorePage() {
  const [filters, setFilters] = useState(initialFilters);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetUser, setTargetUser] = useState(null);
  const [notice, setNotice] = useState('');

  const handleFilterChange = (partial) => {
    setFilters((previous) => ({ ...previous, ...partial }));
  };

  useEffect(() => {
    // Debounce: wait 300ms after the last keystroke before calling the API.
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchUsers(filters);
        setUsers(response.data.data.results);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Could not load members');
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [filters]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          Discover
        </span>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink-900">Explore members</h1>
        <p className="mt-1 text-sm text-ink-500">
          Search by skill, filter by experience and availability, and find complementary partners.
        </p>
      </div>

      {notice && (
        <div className="mb-5">
          <Alert type="success" message={notice} />
        </div>
      )}

      <DiscoveryFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(initialFilters)}
      />

      <div className="mt-6">
        {loading && <Spinner label="Finding members..." />}
        {error && <Alert message={error} />}

        {!loading && !error && users.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-semibold text-ink-900">No members match these filters</p>
            <p className="mt-1 text-sm text-ink-500">
              Try removing a filter or checking a different skill name.
            </p>
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <>
            <p className="mb-4 text-sm text-ink-500">
              Showing <strong>{users.length}</strong> member{users.length === 1 ? '' : 's'}
            </p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {users.map((user) => (
                <UserCard key={user.id} user={user} onRequestExchange={setTargetUser} />
              ))}
            </div>
          </>
        )}
      </div>

      {targetUser && (
        <RequestExchangeModal
          targetUser={targetUser}
          onClose={() => setTargetUser(null)}
          onSuccess={() => {
            setTargetUser(null);
            setNotice('Exchange request sent! Track it on the Requests page.');
          }}
        />
      )}
    </div>
  );
}

export default ExplorePage;
