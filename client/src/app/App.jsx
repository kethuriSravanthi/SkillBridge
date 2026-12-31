import { Routes, Route } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import GuestRoute from '../features/auth/GuestRoute.jsx';
import ProtectedRoute from '../features/auth/ProtectedRoute.jsx';
import HomePage from '../pages/HomePage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import ExplorePage from '../pages/ExplorePage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import UserProfilePage from '../pages/UserProfilePage.jsx';
import RequestsPage from '../pages/RequestsPage.jsx';
import MessagesPage from '../pages/MessagesPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

// AuthProvider wraps all routes so Navbar, pages, and guards can share the auth state.
function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Public page */}
          <Route path="/" element={<HomePage />} />

          {/* Only for guests — logged-in users are redirected to /dashboard */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected — requires a valid JWT */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/users/:id" element={<UserProfilePage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
