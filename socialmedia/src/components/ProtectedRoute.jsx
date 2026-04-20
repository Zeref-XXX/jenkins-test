/**
 * ProtectedRoute.jsx
 *
 * Wraps routes that require authentication.
 * Redirects to /login if the user is not logged in.
 * Shows nothing while the auth state is loading (prevents flash).
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null; // wait for auth check

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
