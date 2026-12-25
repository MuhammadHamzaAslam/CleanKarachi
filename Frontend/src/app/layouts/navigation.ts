import {
  BrushCleaning,
  ClipboardList,
  Droplets,
  LayoutDashboard,
  Map as MapIcon,
  MapPinPlus,
  Plus,
  ThermometerSun,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { flags } from '@/shared/config/flags';
import type { Role } from '@/shared/domain/schemas';
import type { TranslationKey } from '@/shared/i18n';

export type NavItem = { to: string; label: TranslationKey; icon: LucideIcon };

const DASHBOARD: NavItem = { to: '/', label: 'nav.home', icon: LayoutDashboard };
const PROFILE: NavItem = { to: '/profile', label: 'nav.profile', icon: UserRound };
export const REPORT: NavItem = { to: '/report', label: 'nav.report', icon: Plus };
const CLEANUPS: NavItem = { to: '/cleanups', label: 'nav.cleanups', icon: BrushCleaning };
const ACTIVITY: NavItem = { to: '/activity', label: 'nav.activity', icon: ClipboardList };

/** Open to everyone, also without an account. */
export const PUBLIC_ITEMS: NavItem[] = [
  { to: '/heat', label: 'nav.heat', icon: ThermometerSun },
  ...(flags.p1 ? [{ to: '/map', label: 'nav.map', icon: MapIcon } as const] : []),
];

/** Only what the role may really use. The backend decides again on every request. */
export function navItems(role: Role): NavItem[] {
  if (role === 'CITIZEN') return [DASHBOARD, CLEANUPS, ACTIVITY, ...PUBLIC_ITEMS, PROFILE];
  if (role === 'ADMIN' && flags.p1) {
    return [
      DASHBOARD,
      { to: '/admin/places', label: 'nav.places', icon: MapPinPlus },
      ...PUBLIC_ITEMS,
      PROFILE,
    ];
  }
  return [DASHBOARD, ...PUBLIC_ITEMS, PROFILE];
}

/** Section 6.1: the five that citizens need on a phone. The menu has the rest. */
export const BOTTOM_ITEMS: NavItem[] = [
  DASHBOARD,
  CLEANUPS,
  REPORT,
  ACTIVITY,
  { to: '/heat', label: 'nav.heatShort', icon: Droplets },
];
