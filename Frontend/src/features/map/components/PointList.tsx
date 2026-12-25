import { JobStatusBadge } from '@/shared/domain/StatusBadge';
import { useT } from '@/shared/i18n';
import { DemoTag } from '@/shared/ui';
import { cn } from '@/shared/utils/format';
import type { MapPoint } from '../schemas';

type PointListProps = {
  points: MapPoint[];
  nameOf: (point: MapPoint) => string;
  selectedId: string | undefined;
  onSelect: (id: string) => void;
};

export function PointList({ points, nameOf, selectedId, onSelect }: PointListProps) {
  const t = useT();
  return (
    <ul
      aria-label={t('map.list')}
      className="divide-y divide-line overflow-y-auto border-line max-lg:border-t lg:max-h-[calc(100dvh-15rem)] lg:border-l"
    >
      {points.map((point) => (
        <li key={point.id}>
          <button
            type="button"
            aria-pressed={point.id === selectedId}
            onClick={() => onSelect(point.id)}
            className={cn(
              'flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-ice',
              point.id === selectedId && 'bg-sky-soft',
            )}
          >
            <span className="min-w-0 font-semibold">{nameOf(point)}</span>
            {point.kind === 'JOB' ? (
              <JobStatusBadge status={point.status} />
            ) : (
              <span className="flex shrink-0 items-center gap-2 text-sm text-muted">
                {t(`placeType.${point.kind}`)}
                {point.isDemo ? <DemoTag /> : null}
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
