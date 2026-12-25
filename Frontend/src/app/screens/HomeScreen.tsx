import { useAuth } from '@/features/auth';
import { CitizenDashboard } from './CitizenDashboard';
import { LandingPage } from './LandingPage';
import { StaffDashboard } from './StaffDashboard';

/** S03: the same address, a different page for each kind of visitor. */
export function HomeScreen() {
  const { user } = useAuth();
  if (!user) return <LandingPage />;
  return user.role === 'CITIZEN' ? (
    <CitizenDashboard name={user.name} />
  ) : (
    <StaffDashboard user={user} />
  );
}
