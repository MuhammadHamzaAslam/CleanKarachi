import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth';

/** Guides guests to login. The backend enforces the real permission. */
export function RequireAuth() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (user) return <Outlet />;
  return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
}
