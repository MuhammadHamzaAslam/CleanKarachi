import { Navigation } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { isApiError } from '@/shared/api/errors';
import { directionsUrl } from '@/shared/device/directions';
import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { PhotoStrip, QueryError, Skeleton } from '@/shared/ui';
import { buttonClasses } from '@/shared/ui/buttonClasses';
import { formatRelativeTime } from '@/shared/utils/format';
import { ClaimBar } from '../components/ClaimBar';
import { useJob } from '../hooks';

/** S09. */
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>{t(`category.${job.category}`)}</h1>
        <JobStatusBadge status={job.claimable ? 'OPEN' : job.status} />
      </div>

      {afterPhotos.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2>{t('photo.after')}</h2>
          <PhotoStrip photos={afterPhotos} label={t('photo.after')} />
          <h2>{t('photo.before')}</h2>
        </section>
      ) : null}
      <PhotoStrip photos={job.photos} label={t('photo.before')} />

      <section className="flex flex-col gap-2">
        <p className="whitespace-pre-wrap break-words">{job.description}</p>
        {job.address ? <p className="break-words text-muted">{job.address}</p> : null}
        <p className="text-sm text-muted">{formatRelativeTime(job.createdAt, language)}</p>
      </section>

      <section className="flex flex-col gap-2">
        <LazyMap
          className="h-48"
          label={t('location.mapLabel')}
          center={job.location}
          pins={[{ id: job.id, position: job.location, label: t('location.pin') }]}
        />
        <a
          href={directionsUrl(job.location)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('secondary')}
        >
          <Navigation className="size-5" aria-hidden="true" />
          {t('location.directions')}
        </a>
      </section>

      <ClaimBar job={job} />
    </article>
  );
}
