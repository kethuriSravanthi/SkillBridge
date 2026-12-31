import api from '../../lib/api.js';

// Axios automatically serialises the params object into a query string,
// e.g. { skill: 'Python', level: 'Advanced' } → ?skill=Python&level=Advanced
export const fetchUsers = (filters = {}) => api.get('/discovery', { params: filters });
