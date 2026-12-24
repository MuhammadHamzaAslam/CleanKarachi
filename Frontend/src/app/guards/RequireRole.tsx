import { Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import type { Role } from '@/shared/domain/schemas';
import { ForbiddenScreen } from '../screens/SystemScreens';

export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  return user?.role === role ? <Outlet /> : <ForbiddenScreen />;
}
