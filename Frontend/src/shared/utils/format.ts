import type { Language } from '@/shared/i18n';

/** Format metres as "320 m" or "2.4 km". */
export function formatDistance(metres: number): string {
  if (!Number.isFinite(metres) || metres < 0) return '';
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

const TIME_UNITS = [
  { seconds: 31_536_000, en: 'year', romanUr: 'saal' },
  { seconds: 2_592_000, en: 'month', romanUr: 'mahine' },
  { seconds: 604_800, en: 'week', romanUr: 'hafte' },
  { seconds: 86_400, en: 'day', romanUr: 'din' },
  { seconds: 3_600, en: 'hour', romanUr: 'ghante' },
  { seconds: 60, en: 'minute', romanUr: 'minute' },
] as const;

/** "2 hours" / "2 ghante", or null below one minute. Browsers have no Roman Urdu locale. */
function formatDuration(totalSeconds: number, language: Language): string | null {
  const unit = TIME_UNITS.find(({ seconds }) => totalSeconds >= seconds);
  if (!unit) return null;
  const count = Math.floor(totalSeconds / unit.seconds);
  if (language === 'en') return `${count} ${unit.en}${count === 1 ? '' : 's'}`;
  return `${count} ${count === 1 && unit.romanUr === 'ghante' ? 'ghanta' : unit.romanUr}`;
}

/** Past time such as "2 hours ago" / "2 ghante pehle". */
export function formatRelativeTime(isoDate: string, language: Language, now = new Date()): string {
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return '';
  const duration = formatDuration((now.getTime() - time) / 1000, language);
  if (!duration) return language === 'en' ? 'just now' : 'abhi abhi';
  return language === 'en' ? `${duration} ago` : `${duration} pehle`;
}

/** Remaining time such as "18 hours left" / "18 ghante baqi". */
export function formatTimeLeft(isoDate: string, language: Language, now = new Date()): string {
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return '';
  const duration = formatDuration((time - now.getTime()) / 1000, language);
  if (!duration) return language === 'en' ? 'less than a minute left' : 'ek minute se kam baqi';
  return language === 'en' ? `${duration} left` : `${duration} baqi`;
}

/** One decimal at most. Rounding to 42 would contradict a level that starts at 42 (Section 4.2). */
export function formatDegrees(celsius: number): string {
  return String(Math.round(celsius * 10) / 10);
}

/** Round coordinates to 4 decimals so GPS jitter does not refetch (Section 7.5). */
export function roundCoord(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

/**
 * Validate a ?next= redirect target (Section 6.3).
 * Only internal paths are allowed: must start with "/" and not "//" or "/\".
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith('/')) return null;
  if (next.startsWith('//') || next.startsWith('/\\')) return null;
  return next;
}

/** Date and time such as "25 Dec, 9:00 am". */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** Simple class name joiner. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
