import api from '../../lib/api.js';

export const fetchDashboard = () => api.get('/dashboard');
