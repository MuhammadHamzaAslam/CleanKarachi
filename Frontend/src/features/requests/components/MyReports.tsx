import { flattenPages } from '@/shared/api/pages';
import { useT } from '@/shared/i18n';
import { ButtonLink, EmptyState, LoadMore, QueryError, Skeleton } from '@/shared/ui';
import { useMyReports } from '../hooks';
import { ReportCard } from './ReportCard';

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
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {reports.map((report) => (
          <li key={report.id}>
            <ReportCard report={report} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </div>
  );
}
