import { Link } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { cn, formatDegrees } from '@/shared/utils/format';
import { useHeat } from '../hooks';
import { LEVEL_STYLES } from './levels';

/** Heat at a glance in the top bar. Silent while there is nothing to show. */
export function HeatChip() {
  const t = useT();
  const heat = useHeat().query.data;
  if (!heat || heat.feelsLikeC === null) return null;
  const level = t(`heatLevel.${heat.level}`);
  return (
    <Link
      to="/heat"
      aria-label={t('heat.chip', { degrees: formatDegrees(heat.feelsLikeC), level })}
      className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] px-3 font-semibold hover:bg-ice"
    >
      <span
        aria-hidden="true"
        className={cn('size-2.5 rounded-full', LEVEL_STYLES[heat.level].dot)}
      />
      <span className="font-display text-lg">{formatDegrees(heat.feelsLikeC)}°</span>
      <span className="text-sm text-muted">{level}</span>
    </Link>
  );
}
