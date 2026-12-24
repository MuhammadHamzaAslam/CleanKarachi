import { Check } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { RequestStatusBadge } from '@/shared/domain/StatusBadge';
import { useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { Card, PhotoStrip, QueryError, Skeleton } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils/format';
import { useReport } from '../hooks';

/** S07. Progress uses only the timestamps the server sent. */
export function ReportDetailScreen() {
  const t = useT();
  const { id = '' } = useParams();
  const query = useReport(id);
  const report = query.data;

  if (query.isPending) return <Skeleton lines={8} label={t('common.loading')} />;
  if (!report) {
    return (
      <QueryError
        error={query.error}
        onRetry={() => void query.refetch()}
        notFound={{
          title: t('reports.notFound'),
          to: '/activity',
          action: t('activity.reportsTab'),
        }}
      />
    );
  }

  const { job } = report;
  const steps = [
    { label: t('reports.stepSubmitted'), at: report.createdAt },
    { label: t('reports.stepClaimed'), at: job?.claimedAt },
    { label: t('reports.stepDone'), at: job?.completedAt },
  ].filter((step): step is { label: string; at: string } => Boolean(step.at));
  const afterPhotos = job?.afterPhotos ?? [];

  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>{t(`category.${report.category}`)}</h1>
        <RequestStatusBadge status={report.status} jobStatus={job?.status} />
      </div>

      {report.rejectionReason ? (
        <Card className="border-red/40">
          <h2>{t('reports.rejected')}</h2>
          <p>{report.rejectionReason}</p>
        </Card>
      ) : null}

      {afterPhotos.length > 0 ? (
        <section className="flex flex-col gap-4 rounded-[var(--radius-card)] border-2 border-green bg-white p-4">
          <h2>{t('reports.proof')}</h2>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">{t('photo.after')}</h3>
            <PhotoStrip photos={afterPhotos} label={t('photo.after')} />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">{t('photo.before')}</h3>
            <PhotoStrip photos={report.photos} label={t('photo.before')} />
          </div>
        </section>
      ) : (
        <PhotoStrip photos={report.photos} label={t('photo.before')} />
      )}

      <section className="flex flex-col gap-2">
        <h2>{t('reports.progress')}</h2>
        <ol className="flex flex-col gap-3">
          {steps.map((step) => (
            <li key={step.label} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-green text-white">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <span className="flex flex-1 flex-wrap justify-between gap-x-3">
                <span className="font-semibold">{step.label}</span>
                <time dateTime={step.at} className="text-sm text-muted">
                  {formatDateTime(step.at)}
                </time>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2">
        <h2>{t('report.description')}</h2>
        <p className="whitespace-pre-wrap break-words">{report.description}</p>
        {report.address ? <p className="break-words text-muted">{report.address}</p> : null}
        <LazyMap
          className="h-48"
          label={t('location.mapLabel')}
          center={report.location}
          pins={[{ id: report.id, position: report.location, label: t('location.pin') }]}
        />
      </section>
    </article>
  );
}
