import { useEffect, useState } from 'react';
import Alert from '../../../components/Alert.jsx';
import SelectField from '../../../components/SelectField.jsx';
import TextAreaField from '../../../components/TextAreaField.jsx';
import { fetchMyProfile } from '../../profile/profileApi.js';
import { sendExchangeRequest } from '../exchangeApi.js';

const findMatching = (myList, theirList) =>
  myList.find((mine) => theirList.some((theirs) => theirs.name.toLowerCase() === mine.name.toLowerCase()))?.name || '';

// Modal for sending an exchange request to another member.
function RequestExchangeModal({ targetUser, onClose, onSuccess }) {
  const [myProfile, setMyProfile] = useState(null);
  const [skillOffered, setSkillOffered] = useState('');
  const [skillWanted, setSkillWanted] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetchMyProfile();
        const profile = response.data.data.user;
        setMyProfile(profile);
        // Prefer a skill that matches the other member's wish list.
        setSkillOffered(
          findMatching(profile.skillsOffered, targetUser.skillsWanted) ||
            profile.skillsOffered[0]?.name ||
            ''
        );
        setSkillWanted(
          findMatching(profile.skillsWanted, targetUser.skillsOffered) ||
            targetUser.skillsOffered[0]?.name ||
            ''
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load your skills');
      } finally {
        setLoading(false);
      }
    };
    load();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [targetUser, onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!skillOffered || !skillWanted) {
      setError('Please select both a skill you offer and a skill you want to learn');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await sendExchangeRequest({
        receiver: targetUser.id,
        skillOffered,
        skillWanted,
        message: message.trim(),
      });
      onSuccess(response.data.data.exchange);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not send request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Send exchange request"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink-900">Request an exchange</h2>
            <p className="mt-0.5 text-sm text-ink-500">With {targetUser.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-ink-900"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <p className="mt-5 text-sm text-ink-500">Loading your skills...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Alert message={error} />
            <SelectField
              label="Skill you will teach"
              name="skillOffered"
              value={skillOffered}
              onChange={(event) => setSkillOffered(event.target.value)}
              options={(myProfile?.skillsOffered || []).map((skill) => skill.name)}
            />
            <SelectField
              label={`Skill you want to learn from ${targetUser.name}`}
              name="skillWanted"
              value={skillWanted}
              onChange={(event) => setSkillWanted(event.target.value)}
              options={(targetUser.skillsOffered || []).map((skill) => skill.name)}
            />
            <TextAreaField
              label="Message (optional)"
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Say hello and suggest how you would like to exchange..."
              rows={3}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-ink-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default RequestExchangeModal;
