import { Navigate, Outlet, useSearchParams } from 'react-router-dom';
import { roleHome, useAuth } from '@/features/auth';
import { safeNextPath } from '@/shared/utils/format';

export function GuestOnly() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  if (!user) return <Outlet />;
  return <Navigate to={safeNextPath(params.get('next')) ?? roleHome(user.role)} replace />;
}
