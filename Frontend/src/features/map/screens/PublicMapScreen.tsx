import { useSearchParams } from 'react-router-dom';
import { useBarHasLocation } from '@/features/auth';
import { useLastLocation } from '@/shared/device/lastLocation';
import { useT } from '@/shared/i18n';
import { LocationButton } from '@/shared/map/LocationButton';
import { RADII } from '@/shared/map/radius';
import { PageHeader, SelectField } from '@/shared/ui';
import { MapExplorer } from '../components/MapExplorer';

/** Section 9.4. */
export function PublicMapScreen() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const barHasLocation = useBarHasLocation();
  const location = useLastLocation();
  const radius = RADII.find((value) => value === params.get('radius')) ?? '5000';

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('map.title')}
        description={t('map.intro')}
        actions={
          <>
            {location ? (
              <SelectField
                hideLabel
                label={t('jobs.radius')}
                value={radius}
                onChange={(event) => setParams({ radius: event.target.value }, { replace: true })}
                options={RADII.map((value) => ({
                  value,
                  label: t('jobs.within', { km: Number(value) / 1000 }),
                }))}
              />
            ) : null}
            {barHasLocation ? null : <LocationButton />}
          </>
        }
      />
      <MapExplorer
        withList
        radiusM={Number(radius)}
        className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white lg:h-[calc(100dvh-12rem)] lg:min-h-[520px]"
      />
    </div>
  );
}
