import { Link } from 'react-router-dom';
import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { Badge, CardPhoto } from '@/shared/ui';
import { cn, formatDistance, formatRelativeTime, formatTimeLeft } from '@/shared/utils/format';
import type { Job } from '../schemas';

type JobCardProps = { job: Job; selected?: boolean; onPointAt?: () => void };

export function JobCard({ job, selected = false, onPointAt }: JobCardProps) {
  const t = useT();
  const { language } = useLanguage();

  return (
    <Link
      to={`/cleanups/${job.id}`}
      onMouseEnter={onPointAt}
      onFocus={onPointAt}
      className={cn(
        'flex h-full gap-4 rounded-[var(--radius-card)] border bg-white p-3 transition-colors hover:border-navy',
        selected ? 'border-navy ring-1 ring-navy' : 'border-line',
      )}
    >
      <CardPhoto photo={job.afterPhotos?.[0] ?? job.photos[0]} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="flex w-full items-baseline justify-between gap-2">
          <span className="text-base font-bold">{t(`category.${job.category}`)}</span>
          {job.distanceM === undefined ? null : (
            <span className="shrink-0 text-sm font-semibold">{formatDistance(job.distanceM)}</span>
          )}
        </span>
        <span className="line-clamp-2 w-full break-words text-sm text-muted">
          {job.address ?? job.description}
        </span>
        {job.claimedByMe && job.claimExpiresAt ? (
          <span className="text-sm font-semibold">
            {formatTimeLeft(job.claimExpiresAt, language)}
          </span>
        ) : null}
        {job.completedAt ? (
          <span className="text-sm text-muted">
            {formatRelativeTime(job.completedAt, language)}
          </span>
        ) : null}
        {/* An expired claim is claimable again, so it is shown as open. */}
        {job.status === 'OPEN' && !job.claimable ? (
          <Badge tone="red">{t('jobs.notForVolunteers')}</Badge>
        ) : (
          <JobStatusBadge status={job.claimable ? 'OPEN' : job.status} />
        )}
      </span>
    </Link>
  );
}
