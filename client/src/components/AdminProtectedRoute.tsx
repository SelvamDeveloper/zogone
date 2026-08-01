import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paths } from '../routes/paths';

export default function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="zg-admin-loading">
        <p>Loading admin…</p>
      </div>
    );
  }

  if (!user) return <Navigate to={paths.adminLogin} replace />;
  if (!isAdmin) return <Navigate to={paths.home} replace />;

  return <>{children}</>;
}
