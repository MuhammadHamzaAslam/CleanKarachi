import { List, Map as MapIcon, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { setLastLocation, useLastLocation, type UserLocation } from '@/shared/device/lastLocation';
import { useGeolocation } from '@/shared/device/useGeolocation';
import { useT } from '@/shared/i18n';
import { LocationPicker } from '@/shared/map/LocationPicker';
import { Button, ChipGroup } from '@/shared/ui';
import { NearbyResults } from '../components/NearbyResults';

const RADII = ['2000', '5000', '10000'] as const;

/** S08. Radius and view live in the URL; the location stays in memory. */
export function NearbyJobsScreen() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const location = useLastLocation();
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<UserLocation | null>(null);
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

  if (!location || picking) {
    const choice = picked ?? location;
    return (
      <section className="flex flex-col gap-4">
        <h1>{t('jobs.title')}</h1>
        <p>{t('jobs.needLocation')}</p>
        <LocationPicker value={choice} onChange={setPicked} />
        <Button
          fullWidth
          disabled={!choice}
          onClick={() => {
            setLastLocation(choice);
            setPicked(null);
            setPicking(false);
          }}
        >
          {t('jobs.showHere')}
        </Button>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1>{t('jobs.title')}</h1>
        <Button variant="ghost" onClick={() => setPicking(true)}>
          <MapPin className="size-5" aria-hidden="true" />
          {t('jobs.changeLocation')}
        </Button>
      </div>
      <ChipGroup
        label={t('jobs.radius')}
        value={radius}
        onChange={(value) => setParam('radius', value)}
        options={RADII.map((value) => ({ value, label: `${Number(value) / 1000} km` }))}
      />
      <div role="group" aria-label={t('jobs.view')} className="grid grid-cols-2 gap-2">
        {(['list', 'map'] as const).map((option) => {
          const Icon = option === 'list' ? List : MapIcon;
          return (
            <Button
              key={option}
              variant="secondary"
              aria-pressed={view === option}
              className={view === option ? 'ring-2 ring-navy' : 'border-line'}
              onClick={() => setParam('view', option)}
            >
              <Icon className="size-5" aria-hidden="true" />
              {t(option === 'list' ? 'jobs.list' : 'jobs.map')}
            </Button>
          );
        })}
      </div>
      <NearbyResults
        location={location}
        radiusM={Number(radius)}
        view={view}
        onWiden={nextRadius ? () => setParam('radius', nextRadius) : null}
      />
    </section>
  );
}
