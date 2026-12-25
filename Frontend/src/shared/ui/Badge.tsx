import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';

export type BadgeTone = 'neutral' | 'yellow' | 'green' | 'navy' | 'red' | 'sky';

export type BadgeProps = {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-ice text-muted',
  yellow: 'bg-yellow-soft text-[#6b4b00]',
  green: 'bg-green-soft text-[#075a2d]',
  navy: 'bg-[#e4e8f7] text-navy',
  red: 'bg-red-soft text-red',
  sky: 'bg-sky-soft text-[#0f4f96]',
};

/** Colour is always paired with text (Section 5.2). */
export function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-badge)] px-2.5 py-0.5 text-sm font-semibold',
        toneClasses[tone],
        className,
      )}
    >
      {icon ?? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
