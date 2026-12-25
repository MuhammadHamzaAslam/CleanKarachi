import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { ButtonLink } from '@/shared/ui';
import { cn } from '@/shared/utils/format';
import { Brand } from './Brand';
import { LanguageButton } from './LanguageButton';
import { PUBLIC_ITEMS } from './navigation';

/** These pages paint their own full-width sections. */
const FULL_WIDTH = ['/', '/login', '/register'];

/** The website a visitor without an account sees. */
export function PublicShell({ children }: { children: ReactNode }) {
  const t = useT();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-x-6 px-4 py-1.5 lg:px-8">
          <Brand />
          <nav
            aria-label={t('nav.main')}
            className="order-last flex w-full gap-1 border-t border-line py-1 md:order-none md:w-auto md:border-0 md:py-0"
          >
            {PUBLIC_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] px-3 font-semibold',
                    isActive ? 'bg-ice text-navy' : 'text-muted hover:text-navy',
                  )
                }
              >
                <Icon className="size-4.5" aria-hidden="true" />
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <LanguageButton compact />
            {pathname === '/login' ? null : (
              <ButtonLink to="/login" variant="secondary">
                {t('nav.login')}
              </ButtonLink>
            )}
            {pathname === '/register' ? null : (
              <ButtonLink to="/register" className="max-md:hidden">
                {t('auth.createAccount')}
              </ButtonLink>
            )}
          </div>
        </div>
      </header>
      <main
        className={cn(
          'w-full flex-1',
          !FULL_WIDTH.includes(pathname) && 'mx-auto max-w-[1400px] px-4 py-6 lg:px-8 lg:py-8',
        )}
      >
        {children}
      </main>
    </div>
  );
}
