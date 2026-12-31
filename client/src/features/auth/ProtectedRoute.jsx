import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '../../components/Spinner.jsx';
import { useAuth } from './AuthContext.jsx';

// Wraps private pages. While a saved token is being checked we show a spinner;
// unauthenticated visitors are sent to /login, remembering where they wanted to go.
function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Spinner label="Checking your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
