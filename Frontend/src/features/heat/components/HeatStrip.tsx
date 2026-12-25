import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useErrorText } from '@/shared/api/useErrorText';
import { useT } from '@/shared/i18n';
import { DemoTag } from '@/shared/ui';
import { cn, formatDegrees } from '@/shared/utils/format';
import { useHeat } from '../hooks';
import { LEVEL_STYLES } from './levels';
import { SimulateControl } from './SimulateControl';

const SHELL =
  'grid gap-x-8 gap-y-3 rounded-[var(--radius-card)] px-5 py-4 md:grid-cols-[auto_1fr_auto] md:items-center lg:px-6';

/** The heat warning (S03, S04). The level comes from the server and is never worked out here. */
export function HeatStrip({ linkToDetails = false }: { linkToDetails?: boolean }) {
  const t = useT();
  const errorText = useErrorText();
  const { query, location } = useHeat();
  const heat = query.data;

  if (!heat) {
    return (
      <section aria-label={t('heat.title')} className={cn(SHELL, 'border border-line bg-white')}>
        {query.isError ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 md:col-span-3">
            <p className="font-semibold">
              {t('heat.failed')} <span className="font-normal">{errorText(query.error)}</span>
            </p>
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 font-semibold text-green underline"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {t('common.retry')}
            </button>
          </div>
        ) : (
          <div role="status" aria-label={t('common.loading')} className="h-14 md:col-span-3">
            <div className="h-full animate-pulse rounded bg-line/50" />
          </div>
        )}
      </section>
    );
  }

  const { icon: Icon, surface } = LEVEL_STYLES[heat.level];
  const place = location ? (location.area ?? t('heat.atYourPlace')) : t('heat.inCity');

  return (
    <section aria-label={t('heat.title')} className={cn(SHELL, surface)}>
      <div className="flex items-center gap-4">
        <Icon className="size-10 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-display text-xl font-bold leading-tight">
            {t(`heatLevel.${heat.level}`)}
          </p>
          <p className="text-sm">{place}</p>
        </div>
        {heat.feelsLikeC === null ? null : (
          <p className="ml-2 flex flex-col">
            <span className="font-display text-5xl font-bold leading-none">
              {formatDegrees(heat.feelsLikeC)}°
            </span>
            <span className="text-sm">{t('heat.feelsLike')}</span>
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-lg font-semibold">
        {heat.level === 'UNKNOWN' ? <p>{t('heat.unknown')}</p> : null}
        {heat.advice.map((line) => (
          <p key={line}>{line}.</p>
        ))}
        {heat.level === 'NORMAL' && heat.advice.length === 0 ? <p>{t('heat.normal')}</p> : null}
        {heat.simulated ? <DemoTag simulated /> : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SimulateControl />
        {linkToDetails ? (
          <Link
            to="/heat"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] bg-white px-4 font-semibold text-navy hover:bg-ice"
          >
            {t('heat.seePlaces')}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </section>
  );
}
