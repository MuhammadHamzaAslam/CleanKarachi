import type { ReactNode } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { useAuth, type User } from '@/features/auth';
import { HeatChip } from '@/features/heat';
import { useIsDesktop } from '@/shared/device/useIsDesktop';
import { LocationButton } from '@/shared/map/LocationButton';
import { OfflineBanner } from '@/shared/ui';
import { cn } from '@/shared/utils/format';
import { Brand } from './Brand';
import { LanguageButton } from './LanguageButton';
import { BottomNav, MenuDrawer } from './MobileNav';
import { PublicShell } from './PublicShell';
import { Sidebar } from './Sidebar';

function DashboardShell({ user, children }: { user: User; children: ReactNode }) {
  const isDesktop = useIsDesktop();
  const hasBottomNav = !isDesktop && user.role === 'CITIZEN';

  return (
    <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      {isDesktop ? (
        <aside className="sticky top-0 h-dvh">
          <Sidebar user={user} />
        </aside>
      ) : null}
      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-white">
          <div className="flex min-h-16 items-center gap-2 px-4 lg:px-8">
            {isDesktop ? (
              <LocationButton className="max-w-64" />
            ) : (
              <>
                <MenuDrawer user={user} />
                <Brand />
              </>
            )}
            <div className="ml-auto flex items-center gap-1">
              {isDesktop ? <HeatChip /> : null}
              <LanguageButton />
            </div>
          </div>
        </header>
        <main
          className={cn(
            'mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 lg:px-8 lg:py-8',
            hasBottomNav && 'pb-[calc(6rem+env(safe-area-inset-bottom))]',
          )}
        >
          {children}
        </main>
      </div>
      {hasBottomNav ? <BottomNav /> : null}
    </div>
  );
}

/** Visitors get a website, signed-in users a dashboard for their role. */
export function AppLayout() {
  const { user } = useAuth();
  return (
    <>
      <OfflineBanner />
      {user ? (
        <DashboardShell user={user}>
          <Outlet />
        </DashboardShell>
      ) : (
        <PublicShell>
          <Outlet />
        </PublicShell>
      )}
      <ScrollRestoration />
    </>
  );
}
