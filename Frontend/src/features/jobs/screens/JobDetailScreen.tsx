import { Navigation } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { isApiError } from '@/shared/api/errors';
import { directionsUrl } from '@/shared/device/directions';
import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { PageHeader, Panel, PhotoStrip, QueryError, Skeleton } from '@/shared/ui';
import { buttonClasses } from '@/shared/ui/buttonClasses';
import { formatRelativeTime } from '@/shared/utils/format';
import { ClaimBar } from '../components/ClaimBar';
import { useJob } from '../hooks';

/** S09. Photos on the left; what to do and where on the right. */
export function JobDetailScreen() {
  const t = useT();
  const { language } = useLanguage();
  const { id = '' } = useParams();
  const query = useJob(id);
  const job = query.data;

  if (query.isPending) return <Skeleton lines={8} label={t('common.loading')} />;
  // A job that someone else took answers 404, even while an old copy is cached.
  const gone = isApiError(query.error) && query.error.status === 404;
  if (!job || gone) {
    return (
      <QueryError
        error={query.error}
        onRetry={() => void query.refetch()}
        notFound={{ title: t('jobs.gone'), to: '/cleanups', action: t('jobs.seeOthers') }}
      />
    );
  }

  const afterPhotos = job.afterPhotos ?? [];

  return (
    <article className="flex flex-col gap-5">
      <PageHeader
        back={{ to: '/cleanups', label: t('jobs.title') }}
        title={t(`category.${job.category}`)}
        description={job.address}
        badge={<JobStatusBadge status={job.claimable ? 'OPEN' : job.status} />}
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          {afterPhotos.length > 0 ? (
            <Panel title={t('photo.after')}>
              <PhotoStrip photos={afterPhotos} label={t('photo.after')} />
            </Panel>
          ) : null}
          <Panel title={t('photo.before')}>
            <PhotoStrip photos={job.photos} label={t('photo.before')} />
          </Panel>
          <Panel title={t('report.description')}>
            <p className="whitespace-pre-wrap break-words text-lg">{job.description}</p>
            <p className="mt-2 text-sm text-muted">{formatRelativeTime(job.createdAt, language)}</p>
          </Panel>
        </div>
        <div className="flex min-w-0 flex-col gap-5 max-lg:contents lg:sticky lg:top-20">
          <div className="max-lg:order-last max-lg:contents">
            <ClaimBar job={job} />
          </div>
          <Panel
            flush
            title={t('report.where')}
            action={
              <a
                href={directionsUrl(job.location)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('ghost', '-mr-2 px-3')}
              >
                <Navigation className="size-4" aria-hidden="true" />
                {t('location.directions')}
              </a>
            }
          >
            <LazyMap
              bare
              className="h-64 lg:h-80"
              label={t('location.mapLabel')}
              center={job.location}
              pins={[{ id: job.id, position: job.location, label: t('location.pin') }]}
            />
          </Panel>
        </div>
      </div>
    </article>
  );
}
