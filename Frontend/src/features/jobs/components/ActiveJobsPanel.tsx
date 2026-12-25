import { Link } from 'react-router-dom';
import { flattenPages } from '@/shared/api/pages';
import { useLanguage, useT } from '@/shared/i18n';
import { ButtonLink, CardPhoto, Panel, QueryError, Skeleton } from '@/shared/ui';
import { formatTimeLeft } from '@/shared/utils/format';
import { CLAIM_LIMIT } from '../constants';
import { useClaimedJobs } from '../hooks';

/** The volunteer's places for work: taken ones with the time left, and the free ones. */
export function ActiveJobsPanel() {
  const t = useT();
  const { language } = useLanguage();
  const query = useClaimedJobs('CLAIMED');
  const jobs = flattenPages(query.data);
  const free = Math.max(0, CLAIM_LIMIT - jobs.length);

  let content;
  if (query.isPending) {
    content = <Skeleton lines={4} label={t('common.loading')} />;
  } else if (query.isError && jobs.length === 0) {
    content = <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  } else {
    content = (
      <div className="flex flex-col gap-3">
        <ul className="flex flex-col gap-2">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link
                to={`/cleanups/${job.id}`}
                className="flex items-center gap-3 rounded-[var(--radius-button)] border border-line p-2 hover:border-navy"
              >
                <CardPhoto small photo={job.photos[0]} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t(`category.${job.category}`)}</span>
                  <span className="block truncate text-sm text-muted">
                    {job.address ?? job.description}
                  </span>
                  {job.claimExpiresAt ? (
                    <span className="block text-sm font-semibold">
                      {formatTimeLeft(job.claimExpiresAt, language)}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
          {Array.from({ length: free }, (_, index) => (
            <li
              key={index}
              className="flex min-h-14 items-center rounded-[var(--radius-button)] border border-dashed border-muted/40 px-3 text-sm text-muted"
            >
              {t('cleanups.freeSlot')}
            </li>
          ))}
        </ul>
        {free > 0 ? (
          <ButtonLink to="/cleanups" variant="secondary">
            {t('cleanups.findJobs')}
          </ButtonLink>
        ) : null}
      </div>
    );
  }

  return (
    <Panel
      title={t('cleanups.mine', { count: query.data ? jobs.length : '-', max: CLAIM_LIMIT })}
      action={
        <Link to="/activity?tab=cleanups" className="font-semibold text-green underline">
          {t('common.seeAll')}
        </Link>
      }
    >
      {content}
    </Panel>
  );
}
