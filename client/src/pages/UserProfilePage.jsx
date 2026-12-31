import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import RequestExchangeModal from '../features/exchanges/components/RequestExchangeModal.jsx';
import ProfileView from '../features/profile/components/ProfileView.jsx';
import { fetchUserProfile } from '../features/profile/profileApi.js';

function UserProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetchUserProfile(id);
        setUser(response.data.data.user);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Could not load this profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/dashboard" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
        ← Back to dashboard
      </Link>

      <div className="mt-5">
        {loading && <Spinner label="Loading member profile..." />}
        {error && <Alert message={error} />}
        {notice && <div className="mb-5"><Alert type="success" message={notice} /></div>}
        {user && (
          <ProfileView
            user={user}
            onMessage
            onRequestExchange={() => setModalOpen(true)}
          />
        )}
      </div>

      {modalOpen && user && (
        <RequestExchangeModal
          targetUser={user}
          onClose={() => setModalOpen(false)}
          onSuccess={() => {
            setModalOpen(false);
            setNotice('Exchange request sent! Track it on the Requests page.');
          }}
        />
      )}
    </div>
  );
}

export default UserProfilePage;
