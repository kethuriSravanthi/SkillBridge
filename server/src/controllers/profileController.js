import { validateProfileUpdate } from '../validators/profileValidator.js';
import { getOwnProfile, updateProfile, getPublicProfile } from '../services/profileService.js';

// GET /api/profile/me — req.user was attached by the protect middleware.
const getMyProfile = async (req, res) => {
  const user = await getOwnProfile(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Profile fetched',
    data: { user },
  });
};

// PUT /api/profile/me — validate first, then save the complete profile.
const updateMyProfile = async (req, res) => {
  const { errors, value } = validateProfileUpdate(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const user = await updateProfile(req.user._id, value);
  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
};

// GET /api/profile/:id — public profile of another member (no email exposed).
const getUserProfile = async (req, res) => {
  const user = await getPublicProfile(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Profile fetched',
    data: { user },
  });
};

export { getMyProfile, updateMyProfile, getUserProfile };
