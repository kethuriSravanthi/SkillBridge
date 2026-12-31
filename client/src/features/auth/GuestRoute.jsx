import { Navigate, Outlet } from 'react-router-dom';
import Spinner from '../../components/Spinner.jsx';
import { useAuth } from './AuthContext.jsx';

// Keeps already logged-in users away from the login/register pages.
function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Spinner label="Checking your session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
