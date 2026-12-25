import { MapPinPlus } from 'lucide-react';
import type { User } from '@/features/auth';
import { HeatStrip, NearbyPlacesPanel } from '@/features/heat';
import { flags } from '@/shared/config/flags';
import { useT } from '@/shared/i18n';
import { ButtonLink, PageHeader, Panel } from '@/shared/ui';
import { MapPanel } from './MapPanel';

/** What staff can already do. Teams and checking arrive with P2, so no buttons for them. */
export function StaffDashboard({ user }: { user: User }) {
  const t = useT();
  const managesPlaces = user.role === 'ADMIN' && flags.p1;
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('home.greeting', { name: user.name })}
        description={t('home.staffIntro')}
        actions={
          managesPlaces ? (
            <ButtonLink to="/admin/places">
              <MapPinPlus className="size-5" aria-hidden="true" />
              {t('home.managePlaces')}
            </ButtonLink>
          ) : null
        }
      />
      <HeatStrip linkToDetails />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] xl:items-start">
        <MapPanel />
        <div className="flex flex-col gap-5">
          <NearbyPlacesPanel />
          <Panel title={t(`role.${user.role}`)}>
            <p>{t(managesPlaces ? 'home.adminTools' : 'profile.staffNotice')}</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
