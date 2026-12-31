import api from '../../lib/api.js';

// Feature-specific API calls. Pages call these functions instead of Axios directly,
// so endpoint paths live in one place per feature.
export const registerUser = (formData) => api.post('/auth/register', formData);
export const loginUser = (formData) => api.post('/auth/login', formData);
export const fetchCurrentUser = () => api.get('/auth/me');
export const logoutUser = () => api.post('/auth/logout');
