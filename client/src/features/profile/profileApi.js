import api from '../../lib/api.js';

export const fetchMyProfile = () => api.get('/profile/me');
export const updateMyProfile = (profileData) => api.put('/profile/me', profileData);
export const fetchUserProfile = (userId) => api.get(`/profile/${userId}`);
