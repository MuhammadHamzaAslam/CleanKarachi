import { Languages } from 'lucide-react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { useLanguage, useT } from '@/shared/i18n';
import { ButtonLink, OfflineBanner } from '@/shared/ui';
import { BottomNav } from './BottomNav';

/** Shell for every screen. Citizens also get the bottom navigation. */
export function AppLayout() {
  const t = useT();
  const { language, toggleLanguage } = useLanguage();
  const { user, isCitizen } = useAuth();
  const { pathname } = useLocation();
  const onAuthPage = pathname === '/login' || pathname === '/register';
  const nextLanguageLabel =
    language === 'roman-ur' ? t('nav.languageEnglish') : t('nav.languageRomanUrdu');

  return (
    <div className="flex min-h-dvh flex-col">
      <OfflineBanner />
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-3 px-4 py-2">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2 whitespace-nowrap font-display text-lg font-bold text-navy"
          >
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-full bg-green ring-4 ring-green/20"
            />
            {t('app.name')}
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t('nav.switchLanguage')}
              className="inline-flex min-h-12 cursor-pointer items-center gap-1.5 rounded-[var(--radius-button)] border border-line bg-white px-3 py-2 text-sm font-semibold text-navy hover:bg-ice"
            >
              <Languages className="size-4" aria-hidden="true" />
              {nextLanguageLabel}
            </button>
            {!user && !onAuthPage ? <ButtonLink to="/login">{t('nav.login')}</ButtonLink> : null}
            {user && !isCitizen ? (
              <ButtonLink to="/profile" variant="secondary">
                {t('nav.profile')}
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </header>

      <main
        className={`mx-auto w-full max-w-[640px] flex-1 px-4 py-4 ${
          isCitizen ? 'pb-[calc(6rem+env(safe-area-inset-bottom))]' : ''
        }`}
      >
        <Outlet />
      </main>

      {isCitizen ? (
        <BottomNav />
      ) : (
        <footer className="mx-auto w-full max-w-[640px] px-4 pb-6 pt-2 text-sm text-muted">
          {t('app.tagline')}
        </footer>
      )}
      <ScrollRestoration />
    </div>
  );
}
