import axios from 'axios';
import { getToken } from './storage.js';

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

// Request interceptor: runs before every API call.
// If we have a saved JWT, attach it as "Authorization: Bearer <token>".
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
