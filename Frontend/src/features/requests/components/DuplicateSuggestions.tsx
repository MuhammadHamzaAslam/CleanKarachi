import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Category, LatLng } from '@/shared/domain/schemas';
import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useLanguage, useT } from '@/shared/i18n';
import { Button, CardPhoto } from '@/shared/ui';
import { formatDistance, formatRelativeTime } from '@/shared/utils/format';
import { useDebounced } from '@/shared/utils/useDebounced';
import { useDuplicates } from '../hooks';

const DEBOUNCE_MS = 500;

type DuplicateSuggestionsProps = { location: LatLng | null; category: Category | null };

/** Section 9.2. Silent unless there is something to show, and never blocks the report. */
export function DuplicateSuggestions({ location, category }: DuplicateSuggestionsProps) {
  const t = useT();
  const { language } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  const place = useDebounced(location, DEBOUNCE_MS);
  const duplicates = useDuplicates(place, category).data ?? [];
  if (dismissed || duplicates.length === 0) return null;

  return (
    <section
      aria-label={t('duplicates.title')}
      className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-yellow-soft p-4"
    >
      <div>
        <h3 className="font-semibold">{t('duplicates.title')}</h3>
        <p className="text-sm">{t('duplicates.body')}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {duplicates.map((item) => (
          <li
            key={item.jobId}
            className="flex items-center gap-3 rounded-[var(--radius-button)] bg-white p-2"
          >
            <CardPhoto small photo={item.photoUrl ? { url: item.photoUrl } : undefined} />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
              <p className="text-sm">
                <span className="font-semibold">{formatDistance(item.distanceM)}</span>,{' '}
                {formatRelativeTime(item.createdAt, language)}
              </p>
              <JobStatusBadge status={item.status} />
            </div>
            {/* Someone else's claimed job cannot be opened (CG-04). */}
            {item.status === 'OPEN' ? (
              <Link
                to={`/cleanups/${item.jobId}`}
                className="inline-flex min-h-11 items-center px-2 font-semibold text-green underline"
              >
                {t('duplicates.open')}
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="self-start" onClick={() => setDismissed(true)}>
        {t('duplicates.dismiss')}
      </Button>
    </section>
  );
}
