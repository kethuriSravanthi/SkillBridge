import axios from 'axios';

// One shared Axios instance for the whole frontend.
// Because baseURL is "/api", api.get('/health') requests "/api/health",
// which Vite forwards to the Express server on port 5000.
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
