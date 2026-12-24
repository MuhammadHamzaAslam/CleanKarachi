import { flattenPages } from '@/shared/api/pages';
import { useT } from '@/shared/i18n';
import { ButtonLink, EmptyState, LoadMore, QueryError, Skeleton } from '@/shared/ui';
import type { ClaimedStatus } from '../api';
import { useClaimedJobs } from '../hooks';
import { JobCard } from './JobCard';

// Only shown, as in "2/3". The backend enforces the limit.
const CLAIM_LIMIT = 3;

function CleanupSection({ status }: { status: ClaimedStatus }) {
  const t = useT();
  const query = useClaimedJobs(status);
  const jobs = flattenPages(query.data);
  const active = status === 'CLAIMED';

  let content;
  if (query.isPending) {
    content = <Skeleton lines={3} label={t('common.loading')} />;
  } else if (query.isError && jobs.length === 0) {
    content = <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  } else if (jobs.length === 0) {
    content = (
      <EmptyState
        title={t(active ? 'cleanups.noActive' : 'cleanups.noCompleted')}
        action={
          active ? <ButtonLink to="/cleanups">{t('cleanups.findJobs')}</ButtonLink> : undefined
        }
      />
    );
  } else {
    content = (
      <ul className="flex flex-col gap-3">
        {jobs.map((job) => (
          <li key={job.id} className="flex flex-col gap-2">
            <JobCard job={job} />
            {active ? (
              <ButtonLink to={`/cleanups/${job.id}/done`} variant="secondary">
                {t('cleanups.sendProof')}
              </ButtonLink>
            ) : null}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2>
        {active
          ? t('cleanups.active', { count: query.data ? jobs.length : '-', max: CLAIM_LIMIT })
          : t('cleanups.completed')}
      </h2>
      {content}
      <LoadMore query={query} />
    </section>
  );
}

/** S10. */
export function MyCleanups() {
  return (
    <div className="flex flex-col gap-6">
      <CleanupSection status="CLAIMED" />
      <CleanupSection status="DONE" />
    </div>
  );
}
