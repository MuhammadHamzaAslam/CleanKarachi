import { LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import type { User } from '@/features/auth';
import { useAuth } from '@/features/auth';
import { useT } from '@/shared/i18n';
import { buttonClasses } from '@/shared/ui/buttonClasses';
import { cn } from '@/shared/utils/format';
import { Brand } from './Brand';
import { navItems, REPORT } from './navigation';

/** Main navigation of a signed-in user: fixed on a desktop, in a drawer on a phone. */
export function Sidebar({ user, onNavigate }: { user: User; onNavigate?: () => void }) {
  const t = useT();
  const { signOut } = useAuth();
  const [leaving, setLeaving] = useState(false);

  return (
    <div className="on-dark flex h-full flex-col bg-navy-deep text-white">
      <div className="px-5 py-3">
        <Brand onDark />
      </div>
      <div className="patti shrink-0" />

      <nav aria-label={t('nav.main')} className="flex-1 overflow-y-auto px-3 py-5">
        {user.role === 'CITIZEN' ? (
          <Link
            to={REPORT.to}
            onClick={onNavigate}
            className={buttonClasses('accent', 'mb-5 w-full text-lg font-bold')}
          >
            <Plus className="size-5" aria-hidden="true" />
            {t('home.report')}
          </Link>
        ) : null}
        <ul className="flex flex-col gap-1">
          {navItems(user.role).map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-3 rounded-[var(--radius-button)] px-3 font-semibold transition-colors pointer-coarse:min-h-12',
                    isActive
                      ? 'bg-white text-navy'
                      : 'text-white/80 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {t(label)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-white/15 p-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy-soft font-display text-lg font-bold"
          >
            {user.name.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{user.name}</span>
            <span className="block text-sm text-white/70">{t(`role.${user.role}`)}</span>
          </span>
          <button
            type="button"
            disabled={leaving}
            onClick={() => {
              setLeaving(true);
              void signOut();
            }}
            aria-label={t('profile.logout')}
            title={t('profile.logout')}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--radius-button)] text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <LogOut className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
