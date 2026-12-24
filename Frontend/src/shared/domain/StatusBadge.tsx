import { useT } from '@/shared/i18n';
import { Badge, type BadgeTone } from '@/shared/ui';
import type { JobStatus, RequestStatus } from './schemas';

const JOB_TONES: Record<JobStatus, BadgeTone> = {
  OPEN: 'yellow',
  CLAIMED: 'navy',
  DONE: 'green',
  ASSIGNED: 'navy',
  ACCEPTED: 'navy',
  IN_PROGRESS: 'navy',
  AWAITING_VERIFICATION: 'yellow',
  REWORK: 'red',
  VERIFIED: 'green',
  CANCELLED: 'neutral',
};

const REQUEST_TONES: Record<RequestStatus, BadgeTone> = {
  SUBMITTED: 'yellow',
  APPROVED: 'navy',
  REJECTED: 'red',
  RESOLVED: 'green',
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const t = useT();
  return <Badge tone={JOB_TONES[status]}>{t(`jobStatus.${status}`)}</Badge>;
}

/** The reporter sees one badge: a final request status, otherwise the job's (Section 5.6). */
export function RequestStatusBadge({
  status,
  jobStatus,
}: {
  status: RequestStatus;
  jobStatus?: JobStatus | undefined;
}) {
  const t = useT();
  const isFinal = status === 'REJECTED' || status === 'RESOLVED';
  if (!isFinal && jobStatus) return <JobStatusBadge status={jobStatus} />;
  return <Badge tone={REQUEST_TONES[status]}>{t(`requestStatus.${status}`)}</Badge>;
}
