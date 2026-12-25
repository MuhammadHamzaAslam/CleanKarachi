import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/api/useErrorText';
import { useOnline } from '@/shared/device/useOnline';
import { useLanguage, useT } from '@/shared/i18n';
import { Button, ButtonLink, ConfirmSheet, FormAlert, useToast } from '@/shared/ui';
import { formatTimeLeft } from '@/shared/utils/format';
import { useClaimJob, useReleaseJob } from '../hooks';
import type { Job } from '../schemas';

/** Stays above the bottom navigation on phones; a panel beside the photos on a desktop. */
function Bar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-line bg-white p-4 max-lg:sticky max-lg:bottom-[calc(4rem+env(safe-area-inset-bottom))] max-lg:z-10 max-lg:order-last max-lg:-mx-4 max-lg:border-t max-lg:shadow-[var(--shadow-bar)] lg:rounded-[var(--radius-card)] lg:border lg:p-5">
      {children}
    </div>
  );
}

/** Every branch follows what the server said about this job (S09). */
export function ClaimBar({ job }: { job: Job }) {
  const t = useT();
  const { language } = useLanguage();
  const errorText = useErrorText();
  const showToast = useToast();
  const navigate = useNavigate();
  const online = useOnline();
  const [sheet, setSheet] = useState<'claim' | 'release' | null>(null);
  const claim = useClaimJob(job.id);
  const release = useReleaseJob(job.id);

  const onClaim = () => {
    release.reset();
    claim.mutate(undefined, {
      onSuccess: () => showToast(t('jobs.claimed')),
      // A taken job disappears from this screen, so the reason must outlive it.
      onError: (error) => {
        if (isApiError(error) && error.code === 'JOB_ALREADY_CLAIMED') {
          showToast(errorText(error), 'error');
        }
      },
      onSettled: () => setSheet(null),
    });
  };
  const onRelease = () => {
    claim.reset();
    release.mutate(undefined, {
      onSuccess: () => {
        showToast(t('jobs.released'));
        void navigate('/cleanups', { replace: true });
      },
      onError: () => setSheet(null),
    });
  };

  const failure = claim.error ?? release.error;
  const alert = failure ? (
    <FormAlert>
      <p>{errorText(failure)}</p>
      {isApiError(failure) && failure.code === 'CLAIM_LIMIT_REACHED' ? (
        <Link to="/activity?tab=cleanups" className="inline-flex min-h-12 items-center underline">
          {t('activity.cleanupsTab')}
        </Link>
      ) : null}
    </FormAlert>
  ) : null;

  if (job.claimable) {
    return (
      <Bar>
        {alert}
        <Button fullWidth disabled={!online} onClick={() => setSheet('claim')}>
          {t('jobs.claim')}
        </Button>
        <ConfirmSheet
          open={sheet === 'claim'}
          title={t('jobs.safetyTitle')}
          confirmLabel={t('jobs.safetyConfirm')}
          loading={claim.isPending}
          onClose={() => setSheet(null)}
          onConfirm={onClaim}
        >
          <ul className="flex list-disc flex-col gap-1 pl-5 text-lg">
            <li>{t('jobs.safetyGloves')}</li>
            <li>{t('jobs.safetySharp')}</li>
            <li>{t('jobs.safetyChildren')}</li>
          </ul>
        </ConfirmSheet>
      </Bar>
    );
  }

  if (job.status === 'CLAIMED' && job.claimedByMe) {
    return (
      <Bar>
        {alert}
        {job.claimExpiresAt ? (
          <p className="font-display text-xl font-bold max-lg:text-center">
            {formatTimeLeft(job.claimExpiresAt, language)}
          </p>
        ) : null}
        <ButtonLink to={`/cleanups/${job.id}/done`}>{t('jobs.markDone')}</ButtonLink>
        <Button variant="secondary" disabled={!online} onClick={() => setSheet('release')}>
          {t('jobs.release')}
        </Button>
        <ConfirmSheet
          open={sheet === 'release'}
          title={t('jobs.releaseTitle')}
          confirmLabel={t('jobs.release')}
          loading={release.isPending}
          onClose={() => setSheet(null)}
          onConfirm={onRelease}
        >
          <p>{t('jobs.releaseBody')}</p>
        </ConfirmSheet>
      </Bar>
    );
  }

  if (job.status === 'OPEN') {
    return (
      <p role="note" className="rounded-[var(--radius-card)] bg-yellow p-4 text-base font-semibold">
        {t('jobs.hazardousNote')}
      </p>
    );
  }
  return alert;
}
