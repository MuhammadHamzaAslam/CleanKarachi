import { CircleHelp, Flame, Sun, ThermometerSun, type LucideIcon } from 'lucide-react';
import type { HeatLevel } from '../schemas';

/** Section 5.2. Never white text on yellow. */
export const LEVEL_STYLES: Record<HeatLevel, { icon: LucideIcon; surface: string; dot: string }> = {
  NORMAL: { icon: Sun, surface: 'bg-green text-white on-dark', dot: 'bg-green' },
  CAUTION: { icon: ThermometerSun, surface: 'bg-yellow text-navy', dot: 'bg-yellow' },
  DANGER: { icon: Flame, surface: 'bg-red text-white on-dark', dot: 'bg-red' },
  UNKNOWN: { icon: CircleHelp, surface: 'bg-line text-navy', dot: 'bg-muted' },
};
