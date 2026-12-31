import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import ProfileView from '../features/profile/components/ProfileView.jsx';
import { fetchUserProfile } from '../features/profile/profileApi.js';

function UserProfilePage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        {user && <ProfileView user={user} />}
      </div>
    </div>
  );
}

export default UserProfilePage;
