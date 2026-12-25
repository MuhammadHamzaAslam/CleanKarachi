import { useState } from 'react';
import { flattenPages } from '@/shared/api/pages';
import { useIsDesktop } from '@/shared/device/useIsDesktop';
import type { LatLng } from '@/shared/domain/schemas';
import { useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { radiusZoom } from '@/shared/map/radius';
import { Button, ButtonLink, EmptyState, LoadMore, QueryError, Skeleton } from '@/shared/ui';
import { useNearbyJobs } from '../hooks';
import { JobCard } from './JobCard';

type NearbyResultsProps = {
  location: LatLng;
  radiusM: number;
  /** Phones show one at a time; a desktop shows both. */
  view: 'list' | 'map';
  onWiden: (() => void) | null;
};

export function NearbyResults({ location, radiusM, view, onWiden }: NearbyResultsProps) {
  const t = useT();
  const isDesktop = useIsDesktop();
  const query = useNearbyJobs({ lat: location.lat, lng: location.lng, radiusM });
  const jobs = flattenPages(query.data);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = jobs.find((job) => job.id === selectedId);

  if (query.isPending) return <Skeleton lines={6} label={t('common.loading')} />;
  if (query.isError && jobs.length === 0) {
    return <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  }

  const list =
    jobs.length === 0 ? (
      <EmptyState
        title={t('jobs.empty')}
        action={
          <div className="flex flex-col gap-2">
            {onWiden ? <Button onClick={onWiden}>{t('jobs.widen')}</Button> : null}
            <ButtonLink to="/report" variant="secondary">
              {t('home.report')}
            </ButtonLink>
          </div>
        }
      />
    ) : (
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard
                job={job}
                selected={job.id === selectedId}
                {...(isDesktop ? { onPointAt: () => setSelectedId(job.id) } : {})}
              />
            </li>
          ))}
        </ul>
        <LoadMore query={query} />
      </div>
    );

  const map = (
    <LazyMap
      wheelZoom={isDesktop}
      className={isDesktop ? 'sticky top-20 h-[calc(100dvh-7rem)] max-h-[760px]' : 'h-96'}
      label={t('jobs.mapLabel')}
      center={location}
      zoom={radiusZoom(radiusM)}
      me={location}
      selectedId={selectedId}
      onSelect={setSelectedId}
      pins={jobs.map((job) => ({
        id: job.id,
        position: job.location,
        kind: job.claimable ? ('job' as const) : ('blocked' as const),
        label: t(`category.${job.category}`),
      }))}
    />
  );

  if (isDesktop) {
    return (
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-5">
        {list}
        {map}
      </div>
    );
  }
  if (view === 'list' || jobs.length === 0) return list;
  return (
    <div className="flex flex-col gap-3">
      {map}
      <div aria-live="polite">
        {selected ? (
          <JobCard job={selected} />
        ) : (
          <p className="text-sm text-muted">{t('jobs.mapHint')}</p>
        )}
      </div>
      <LoadMore query={query} />
    </div>
  );
}
