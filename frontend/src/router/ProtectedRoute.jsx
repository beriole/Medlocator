import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, dashboardPath } from '../stores/authStore';

// Garde de route côté client. Redirige vers /connexion si non authentifié,
// ou vers le bon dashboard si le rôle ne correspond pas aux rôles autorisés.
export default function ProtectedRoute({ roles, children }) {
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/connexion" state={{ from: location }} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }
  return children;
}
