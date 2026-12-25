import { BrushCleaning, Plus } from 'lucide-react';
import { HeatStrip, NearbyPlacesPanel } from '@/features/heat';
import { ActiveJobsPanel } from '@/features/jobs';
import { RecentReportsPanel } from '@/features/requests';
import { useT } from '@/shared/i18n';
import { ButtonLink, PageHeader } from '@/shared/ui';
import { MapPanel } from './MapPanel';

export function CitizenDashboard({ name }: { name: string }) {
  const t = useT();
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('home.greeting', { name })}
        description={t('home.citizenIntro')}
        actions={
          <>
            <ButtonLink to="/cleanups" variant="secondary">
              <BrushCleaning className="size-5" aria-hidden="true" />
              {t('home.help')}
            </ButtonLink>
            <ButtonLink to="/report">
              <Plus className="size-5" aria-hidden="true" />
              {t('home.newReport')}
            </ButtonLink>
          </>
        }
      />
      <HeatStrip linkToDetails />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] xl:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          <MapPanel />
          <RecentReportsPanel />
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2 md:items-start xl:grid-cols-1">
          <ActiveJobsPanel />
          <NearbyPlacesPanel />
        </div>
      </div>
    </div>
  );
}
