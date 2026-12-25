import { Link } from 'react-router-dom';
import { flattenPages } from '@/shared/api/pages';
import { useT } from '@/shared/i18n';
import { ButtonLink, Panel, QueryError, Skeleton } from '@/shared/ui';
import { useMyReports } from '../hooks';
import { ReportRow } from './ReportRow';

const SHOWN = 5;

/** The citizen's latest reports, on the dashboard. */
export function RecentReportsPanel() {
  const t = useT();
  const query = useMyReports(SHOWN);
  const reports = flattenPages(query.data).slice(0, SHOWN);

  let content;
  if (query.isPending) {
    content = <Skeleton lines={5} className="p-5" label={t('common.loading')} />;
  } else if (query.isError && reports.length === 0) {
    content = <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  } else if (reports.length === 0) {
    content = (
      <div className="flex flex-col items-start gap-3 p-4 lg:p-5">
        <p className="text-muted">{t('reports.emptyHint')}</p>
        <ButtonLink to="/report">{t('home.newReport')}</ButtonLink>
      </div>
    );
  } else {
    content = (
      <ul className="divide-y divide-line">
        {reports.map((report) => (
          <li key={report.id}>
            <ReportRow report={report} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Panel
      flush
      title={t('activity.reportsTab')}
      action={
        <Link to="/activity" className="font-semibold text-green underline">
          {t('common.seeAll')}
        </Link>
      }
    >
      {content}
    </Panel>
  );
}
