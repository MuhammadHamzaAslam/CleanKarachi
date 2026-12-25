import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useBarHasLocation } from '@/features/auth';
import { flattenPages } from '@/shared/api/pages';
import { setLastLocation, useLastLocation } from '@/shared/device/lastLocation';
import { useGeolocation } from '@/shared/device/useGeolocation';
import { useT } from '@/shared/i18n';
import { CITY_CENTER, CITY_RADIUS_M } from '@/shared/map/areas';
import { LazyMap } from '@/shared/map/LazyMap';
import { LocationButton } from '@/shared/map/LocationButton';
import { RADII, radiusZoom } from '@/shared/map/radius';
import {
  Button,
  ChipGroup,
  EmptyState,
  LoadMore,
  PageHeader,
  Panel,
  QueryError,
  SelectField,
  Skeleton,
} from '@/shared/ui';
import { HeatStrip } from '../components/HeatStrip';
import { PlaceList } from '../components/PlaceList';
import { useNearbyPlaces } from '../hooks';
import { PLACE_FILTERS } from '../schemas';

/** S04. Filters live in the URL; the place stays in memory. */
export function HeatScreen() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const barHasLocation = useBarHasLocation();
  const location = useLastLocation();
  const [selectedId, setSelectedId] = useState<string>();
  useGeolocation(setLastLocation, location === null);

  const type = PLACE_FILTERS.find((value) => value === params.get('type'));
  const chosenRadius = RADII.find((value) => value === params.get('radius')) ?? '2000';
  const nextRadius = RADII[RADII.indexOf(chosenRadius) + 1];
  const center = location ?? CITY_CENTER;
  const radiusM = location ? Number(chosenRadius) : CITY_RADIUS_M;
  const query = useNearbyPlaces({ lat: center.lat, lng: center.lng, radiusM, type });
  const places = flattenPages(query.data);

  const setParam = (name: 'type' | 'radius', value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };

  let results;
  if (query.isPending) {
    results = <Skeleton lines={6} className="p-5" label={t('common.loading')} />;
  } else if (query.isError && places.length === 0) {
    results = <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  } else if (places.length === 0) {
    results = (
      <EmptyState
        title={t('heat.empty')}
        action={
          location && nextRadius ? (
            <Button onClick={() => setParam('radius', nextRadius)}>{t('jobs.widen')}</Button>
          ) : undefined
        }
      />
    );
  } else {
    results = (
      <>
        <PlaceList
          places={places}
          showDistance={location !== null}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        <div className="flex justify-center p-3 empty:hidden">
          <LoadMore query={query} />
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('heat.title')}
        description={t('heat.intro')}
        actions={barHasLocation ? null : <LocationButton />}
      />
      <HeatStrip />
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <ChipGroup
          label={t('heat.filter')}
          value={type ?? 'ALL'}
          onChange={(value) => setParam('type', value === 'ALL' ? '' : value)}
          options={[
            { value: 'ALL', label: t('common.all') },
            ...PLACE_FILTERS.map((value) => ({ value, label: t(`placeType.${value}`) })),
          ]}
        />
        {location ? (
          <SelectField
            hideLabel
            label={t('jobs.radius')}
            value={chosenRadius}
            onChange={(event) => setParam('radius', event.target.value)}
            options={RADII.map((value) => ({
              value,
              label: t('jobs.within', { km: Number(value) / 1000 }),
            }))}
          />
        ) : null}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <Panel flush title={t('heat.placesTitle')}>
          {location ? null : (
            <p className="border-b border-line bg-ice px-5 py-3 text-sm">{t('heat.cityList')}</p>
          )}
          {results}
        </Panel>
        <LazyMap
          wheelZoom
          className="h-80 lg:sticky lg:top-20 lg:h-[calc(100dvh-7rem)] lg:max-h-[720px]"
          label={t('heat.mapLabel')}
          center={center}
          zoom={location ? radiusZoom(radiusM) : 12}
          me={location ?? undefined}
          selectedId={selectedId}
          onSelect={setSelectedId}
          pins={places.map((place) => ({
            id: place.id,
            position: place.location,
            label: place.name,
            kind: place.type === 'WATER' ? ('water' as const) : ('shade' as const),
          }))}
        />
      </div>
    </div>
  );
}
