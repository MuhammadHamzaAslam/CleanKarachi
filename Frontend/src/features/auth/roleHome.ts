import type { Role } from '@/shared/domain/schemas';

/** Staff screens are P2, so staff accounts land on their profile (Section 6.4). */
export function roleHome(role: Role): string {
  return role === 'CITIZEN' ? '/' : '/profile';
}
