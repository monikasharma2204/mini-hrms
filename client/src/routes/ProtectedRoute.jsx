import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { FullPageSpinner } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { ROLE_HOME } from '../utils/constants';

/**
 * UX-level guard only: it decides which screens to show. Real access control is enforced by
 * the API on every request, so bypassing this in the browser exposes no data.
 */
export default function ProtectedRoute({ roles }) {
  const { user, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />;
  return <Outlet />;
}
