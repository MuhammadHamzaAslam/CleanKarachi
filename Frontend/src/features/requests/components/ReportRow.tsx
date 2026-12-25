import { Link } from 'react-router-dom';
import { RequestStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { CardPhoto } from '@/shared/ui';
import { formatRelativeTime } from '@/shared/utils/format';
import type { ReportListItem } from '../schemas';

/** One line on a wide screen, stacked on a phone. The whole row is the link. */
export function ReportRow({ report }: { report: ReportListItem }) {
  const t = useT();
  const { language } = useLanguage();

  return (
    <Link
      to={`/activity/reports/${report.id}`}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-ice md:grid-cols-[auto_minmax(0,1fr)_9rem_12rem] lg:px-5"
    >
      <span className="max-md:row-span-3">
        <CardPhoto small photo={report.photos[0]} />
      </span>
      <span className="min-w-0">
        <span className="block font-bold">{t(`category.${report.category}`)}</span>
        {report.address ? (
          <span className="block truncate text-sm text-muted">{report.address}</span>
        ) : null}
      </span>
      <span className="text-sm text-muted">{formatRelativeTime(report.createdAt, language)}</span>
      <span>
        <RequestStatusBadge status={report.status} jobStatus={report.job?.status} />
      </span>
    </Link>
  );
}
