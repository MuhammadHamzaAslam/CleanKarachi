import { flags } from '@/shared/config/flags';
import { useT } from '@/shared/i18n';
import type { SimulatedLevel } from '../schemas';
import { setSimulatedLevel, useSimulatedLevel } from '../simulation';

const LEVELS: SimulatedLevel[] = ['NORMAL', 'CAUTION', 'DANGER'];

/** For the demo only. The server ignores it unless it runs in demo mode. */
export function SimulateControl() {
  const t = useT();
  const level = useSimulatedLevel();
  if (!flags.demoControls) return null;
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      {t('heat.simulate')}
      <select
        value={level ?? ''}
        onChange={(event) =>
          setSimulatedLevel(LEVELS.find((value) => value === event.target.value) ?? null)
        }
        className="min-h-11 cursor-pointer rounded-[var(--radius-button)] border border-line bg-white px-2 text-navy"
      >
        <option value="">{t('heat.simulateOff')}</option>
        {LEVELS.map((value) => (
          <option key={value} value={value}>
            {t(`heatLevel.${value}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
