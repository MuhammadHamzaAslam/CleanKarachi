import { useState } from 'react';
import { flattenPages } from '@/shared/api/pages';
import type { LatLng } from '@/shared/domain/schemas';
import { useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { Button, ButtonLink, EmptyState, LoadMore, QueryError, Skeleton } from '@/shared/ui';
import { useNearbyJobs } from '../hooks';
import { JobCard } from './JobCard';

type NearbyResultsProps = {
  location: LatLng;
  radiusM: number;
  view: 'list' | 'map';
  onWiden: (() => void) | null;
};

export function NearbyResults({ location, radiusM, view, onWiden }: NearbyResultsProps) {
  const t = useT();
  const query = useNearbyJobs({ lat: location.lat, lng: location.lng, radiusM });
  const jobs = flattenPages(query.data);
  const [selectedId, setSelectedId] = useState<string>();
  const selected = jobs.find((job) => job.id === selectedId);

  if (query.isPending) return <Skeleton lines={6} label={t('common.loading')} />;
  if (query.isError && jobs.length === 0) {
    return <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  }
  if (jobs.length === 0) {
    return (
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
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {view === 'map' ? (
        <>
          <LazyMap
            className="h-80"
            label={t('jobs.mapLabel')}
            center={location}
            zoom={radiusM > 5000 ? 12 : radiusM > 2000 ? 13 : 14}
            selectedId={selectedId}
            onSelect={setSelectedId}
            pins={jobs.map((job) => ({
              id: job.id,
              position: job.location,
              muted: !job.claimable,
              label: t(`category.${job.category}`),
            }))}
          />
          <div aria-live="polite">
            {selected ? (
              <JobCard job={selected} />
            ) : (
              <p className="text-sm text-muted">{t('jobs.mapHint')}</p>
            )}
          </div>
        </>
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={query} />
    </div>
  );
}
