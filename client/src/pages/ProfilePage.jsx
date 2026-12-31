import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import Spinner from '../components/Spinner.jsx';
import ProfileForm from '../features/profile/components/ProfileForm.jsx';
import ProfileView from '../features/profile/components/ProfileView.jsx';
import { fetchMyProfile, updateMyProfile } from '../features/profile/profileApi.js';

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [skillFocus, setSkillFocus] = useState('');
  const [success, setSuccess] = useState('');

  const loadProfile = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const response = await fetchMyProfile();
      setUser(response.data.data.user);
      setStatus('success');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not load your profile');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (profileData) => {
    const response = await updateMyProfile(profileData);
    setUser(response.data.data.user);
    setEditing(false);
    setSkillFocus('');
    setSuccess('Your profile has been saved.');
  };

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Spinner label="Loading your profile..." />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Alert message={error} />
        <button
          type="button"
          onClick={loadProfile}
          className="mt-4 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {success && !editing && (
        <div className="mb-5">
          <Alert type="success" message={success} />
        </div>
      )}
      {editing ? (
        <ProfileForm
          initialProfile={user}
          focusSkills={skillFocus}
          onSave={handleSave}
          onCancel={() => {
            setEditing(false);
            setSkillFocus('');
            setSuccess('');
          }}
        />
      ) : (
        <ProfileView
          user={user}
          isOwnProfile
          onEdit={() => {
            setSuccess('');
            setSkillFocus('');
            setEditing(true);
          }}
          onManageSkills={(group) => {
            setSuccess('');
            setSkillFocus(group);
            setEditing(true);
          }}
        />
      )}
    </div>
  );
}

export default ProfilePage;
