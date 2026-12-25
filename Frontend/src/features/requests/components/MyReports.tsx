import { flattenPages } from '@/shared/api/pages';
import { useT } from '@/shared/i18n';
import { ButtonLink, EmptyState, LoadMore, QueryError, Skeleton } from '@/shared/ui';
import { useMyReports } from '../hooks';
import { ReportRow } from './ReportRow';

/** S06. */
export function MyReports() {
  const t = useT();
  const query = useMyReports();
  const reports = flattenPages(query.data);

  if (query.isPending) return <Skeleton lines={6} label={t('common.loading')} />;
  if (query.isError && reports.length === 0) {
    return <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  }
  if (reports.length === 0) {
    return (
      <EmptyState
        title={t('reports.empty')}
        action={<ButtonLink to="/report">{t('home.report')}</ButtonLink>}
      />
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white">
        {reports.map((report) => (
          <li key={report.id}>
            <ReportRow report={report} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </div>
  );
}
