import { List, Map as MapIcon } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useBarHasLocation } from '@/features/auth';
import { setLastLocation, useLastLocation } from '@/shared/device/lastLocation';
import { useGeolocation } from '@/shared/device/useGeolocation';
import { useIsDesktop } from '@/shared/device/useIsDesktop';
import { useT } from '@/shared/i18n';
import { LocationButton } from '@/shared/map/LocationButton';
import { LocationChooser } from '@/shared/map/LocationChooser';
import { RADII } from '@/shared/map/radius';
import { Button, ChipGroup, PageHeader, Panel } from '@/shared/ui';
import { NearbyResults } from '../components/NearbyResults';

/** S08. Radius and view live in the URL; the location stays in memory. */
export function NearbyJobsScreen() {
  const t = useT();
  const isDesktop = useIsDesktop();
  const barHasLocation = useBarHasLocation();
  const [params, setParams] = useSearchParams();
  const location = useLastLocation();
  // Uses GPS straight away only if permission was given earlier.
  useGeolocation(setLastLocation, location === null);

  const radius = RADII.find((value) => value === params.get('radius')) ?? '2000';
  const nextRadius = RADII[RADII.indexOf(radius) + 1];
  const view = params.get('view') === 'map' ? 'map' : 'list';
  const setParam = (name: 'radius' | 'view', value: string) => {
    const next = new URLSearchParams(params);
    next.set(name, value);
    setParams(next, { replace: true });
  };

  if (!location) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader title={t('jobs.title')} description={t('jobs.intro')} />
        <Panel title={t('jobs.needLocation')} className="max-w-3xl">
          <LocationChooser confirmLabel={t('jobs.showHere')} />
        </Panel>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('jobs.title')}
        description={t('jobs.intro')}
        actions={barHasLocation ? null : <LocationButton />}
      />
      <div className="flex flex-wrap items-center gap-3">
        <ChipGroup
          label={t('jobs.radius')}
          value={radius}
          onChange={(value) => setParam('radius', value)}
          options={RADII.map((value) => ({ value, label: `${Number(value) / 1000} km` }))}
        />
        {isDesktop ? null : (
          <div role="group" aria-label={t('jobs.view')} className="flex gap-2">
            {(['list', 'map'] as const).map((option) => {
              const Icon = option === 'list' ? List : MapIcon;
              return (
                <Button
                  key={option}
                  variant="secondary"
                  aria-pressed={view === option}
                  className={view === option ? 'border-navy ring-1 ring-navy' : ''}
                  onClick={() => setParam('view', option)}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {t(option === 'list' ? 'jobs.list' : 'jobs.map')}
                </Button>
              );
            })}
          </div>
        )}
      </div>
      <NearbyResults
        location={location}
        radiusM={Number(radius)}
        view={view}
        onWiden={nextRadius ? () => setParam('radius', nextRadius) : null}
      />
    </div>
  );
}
