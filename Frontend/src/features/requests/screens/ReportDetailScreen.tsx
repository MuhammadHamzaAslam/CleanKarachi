import { Check } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { RecyclableList } from '@/shared/domain/RecyclableList';
import { RequestStatusBadge } from '@/shared/domain/StatusBadge';
import { useT } from '@/shared/i18n';
import { LazyMap } from '@/shared/map/LazyMap';
import { PageHeader, Panel, PhotoStrip, QueryError, Skeleton } from '@/shared/ui';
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
      <PageHeader
        back={{ to: '/activity', label: t('activity.reportsTab') }}
        title={t(`category.${report.category}`)}
        description={report.address}
        badge={<RequestStatusBadge status={report.status} jobStatus={job?.status} />}
      />

      {report.rejectionReason ? (
        <section className="rounded-[var(--radius-card)] border border-red/40 bg-red-soft p-4">
          <h2>{t('reports.rejected')}</h2>
          <p>{report.rejectionReason}</p>
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          {afterPhotos.length > 0 ? (
            <Panel title={t('reports.proof')} className="border-2 border-green!">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">{t('photo.before')}</h3>
                  <PhotoStrip photos={report.photos} label={t('photo.before')} />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">{t('photo.after')}</h3>
                  <PhotoStrip photos={afterPhotos} label={t('photo.after')} />
                </div>
              </div>
            </Panel>
          ) : (
            <Panel title={t('photo.before')}>
              <PhotoStrip photos={report.photos} label={t('photo.before')} />
            </Panel>
          )}
          <Panel title={t('report.description')}>
            <p className="whitespace-pre-wrap break-words text-lg">{report.description}</p>
          </Panel>
          {report.recyclables.length > 0 ? (
            <Panel title={t('ai.title')} description={t('ai.label')}>
              <RecyclableList items={report.recyclables} />
            </Panel>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Panel title={t('reports.progress')}>
            <ol className="flex flex-col">
              {steps.map((step, index) => (
                <li key={step.label} className="relative flex items-start gap-3 pb-5 last:pb-0">
                  {index < steps.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-3 top-7 w-0.5 -translate-x-1/2 bg-green"
                    />
                  ) : null}
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-green text-white">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-semibold">{step.label}</span>
                    <time dateTime={step.at} className="text-sm text-muted">
                      {formatDateTime(step.at)}
                    </time>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
          <Panel flush title={t('report.where')}>
            <LazyMap
              bare
              className="h-64"
              label={t('location.mapLabel')}
              center={report.location}
              pins={[{ id: report.id, position: report.location, label: t('location.pin') }]}
            />
          </Panel>
        </div>
      </div>
    </article>
  );
}
