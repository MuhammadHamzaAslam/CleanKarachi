import { flags } from '@/shared/config/flags';
import type { Role } from '@/shared/domain/schemas';

/** Every role has a dashboard at `/`; admins start with the tool only they have (Section 6.4). */
export function roleHome(role: Role): string {
  return role === 'ADMIN' && flags.p1 ? '/admin/places' : '/';
}
