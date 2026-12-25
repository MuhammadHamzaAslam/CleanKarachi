import { Navigation, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { directionsUrl } from '@/shared/device/directions';
import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useT } from '@/shared/i18n';
import { DemoTag } from '@/shared/ui';
import type { MapPoint } from '../schemas';

type PointDetailsProps = { point: MapPoint; name: string; onClose: () => void };

/** Floats over the map, so choosing a pin never moves the page. */
export function PointDetails({ point, name, onClose }: PointDetailsProps) {
  const t = useT();
  const { isCitizen, user } = useAuth();
  // Someone else's claimed job cannot be opened (CG-04).
  const canOpen = point.kind === 'JOB' && point.status === 'OPEN' && (isCitizen || !user);

  return (
    <section
      aria-label={name}
      className="absolute inset-x-3 bottom-8 z-10 flex flex-col gap-2 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-sheet)] sm:right-auto sm:w-80"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col items-start gap-1">
          <h3 className="text-lg font-semibold leading-tight">{name}</h3>
          {point.kind === 'JOB' ? (
            <JobStatusBadge status={point.status} />
          ) : (
            <span className="text-sm text-muted">{t(`placeType.${point.kind}`)}</span>
          )}
          {point.kind !== 'JOB' && point.isDemo ? <DemoTag /> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="-mr-2 -mt-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-button)] hover:bg-ice"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap gap-x-5">
        {canOpen ? (
          <Link
            to={`/cleanups/${point.id}`}
            className="inline-flex min-h-11 items-center font-semibold text-green underline"
          >
            {t('map.openJob')}
          </Link>
        ) : null}
        <a
          href={directionsUrl(point.location)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-green underline"
        >
          <Navigation className="size-4" aria-hidden="true" />
          {t('location.directions')}
        </a>
      </div>
    </section>
  );
}
