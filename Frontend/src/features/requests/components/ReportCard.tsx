import { Link } from 'react-router-dom';
import { RequestStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { CardPhoto } from '@/shared/ui';
import { formatRelativeTime } from '@/shared/utils/format';
import type { ReportListItem } from '../schemas';

export function ReportCard({ report }: { report: ReportListItem }) {
  const t = useT();
  const { language } = useLanguage();

  return (
    <Link
      to={`/activity/reports/${report.id}`}
      className="flex gap-3 rounded-[var(--radius-card)] border border-line bg-white p-3 hover:border-navy"
    >
      <CardPhoto photo={report.photos[0]} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="text-base font-bold">{t(`category.${report.category}`)}</span>
        {report.address ? (
          <span className="w-full truncate text-sm text-muted">{report.address}</span>
        ) : null}
        <span className="text-sm text-muted">{formatRelativeTime(report.createdAt, language)}</span>
        <RequestStatusBadge status={report.status} jobStatus={report.job?.status} />
      </span>
    </Link>
  );
}
