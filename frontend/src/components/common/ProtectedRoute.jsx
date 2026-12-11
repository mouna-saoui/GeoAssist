import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/authContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-on-surface-variant">
          <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
            progress_activity
          </span>
          <p className="font-body text-body-md">Chargement de votre session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback = user.role === 'technicien' ? '/tech/dashboard' : '/client/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
