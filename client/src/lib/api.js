import axios from 'axios';
import { clearToken, getToken } from './storage.js';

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

// Response interceptor: if a protected endpoint returns 401 (expired/invalid token),
// drop the saved token and notify AuthContext so ProtectedRoute sends the user to /login.
// Login itself can legitimately return 401 for wrong credentials, so we exclude it.
const PUBLIC_AUTH_URLS = ['/auth/login', '/auth/register'];
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !PUBLIC_AUTH_URLS.includes(url)) {
      clearToken();
      window.dispatchEvent(new Event('skillbridge:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
