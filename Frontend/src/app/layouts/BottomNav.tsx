import { BrushCleaning, ClipboardList, Home, Plus, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';

const ITEMS = [
  { to: '/', label: 'nav.home', icon: Home },
  { to: '/cleanups', label: 'nav.cleanups', icon: BrushCleaning },
  { to: '/report', label: 'nav.report', icon: Plus },
  { to: '/activity', label: 'nav.activity', icon: ClipboardList },
  { to: '/profile', label: 'nav.profile', icon: UserRound },
] as const;

/** Section 6.1. Reporting is the main action, so it is the only filled item. */
export function BottomNav() {
  const t = useT();
  return (
    <nav
      aria-label={t('nav.main')}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-bar)]"
    >
      <ul className="mx-auto grid max-w-[640px] grid-cols-5">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-xs font-semibold leading-tight',
                  isActive ? 'text-green' : 'text-muted hover:text-navy',
                )
              }
            >
              <span
                className={cn(
                  'inline-flex items-center justify-center',
                  to === '/report' ? 'size-9 rounded-full bg-green text-white' : 'size-6',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {t(label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
