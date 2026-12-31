import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { clearToken, getToken, setToken } from '../../lib/storage.js';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from './authApi.js';

// Context lets any component (Navbar, pages, guards) read the logged-in user
// without passing props down through every level.
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while checking a saved token

  useEffect(() => {
    const restoreSession = async () => {
      // If there is no saved token, there is no session to restore.
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        // The Axios interceptor already attached "Authorization: Bearer <token>".
        const response = await fetchCurrentUser();
        setUser(response.data.data.user);
      } catch {
        // Token expired or invalid — clean it up so the user gets the login page.
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // api.js dispatches this when a protected request returns 401 (expired token).
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('skillbridge:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('skillbridge:unauthorized', handleUnauthorized);
  }, []);

  const saveSession = useCallback((data) => {
    setToken(data.token);
    setUser(data.user);
  }, []);

  const register = async (formData) => {
    const response = await registerUser(formData);
    saveSession(response.data.data);
    return response.data.data.user;
  };

  const login = async (formData) => {
    const response = await loginUser(formData);
    saveSession(response.data.data);
    return response.data.data.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Even if the API call fails, remove the local session.
    }
    clearToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook for reading the context with a helpful error if used outside AuthProvider.
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};

export { AuthProvider, useAuth };
