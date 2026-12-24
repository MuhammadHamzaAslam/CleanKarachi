import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';

export type BadgeTone = 'neutral' | 'yellow' | 'green' | 'navy' | 'red';

export type BadgeProps = {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-line text-navy',
  yellow: 'bg-yellow text-navy',
  green: 'bg-green text-white',
  navy: 'bg-navy text-white',
  red: 'bg-red text-white',
};

/** Never white text on yellow. Colour is always paired with text (Section 5.2). */
export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-[var(--radius-badge)] px-2.5 py-1 text-sm font-semibold',
        toneClasses[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
