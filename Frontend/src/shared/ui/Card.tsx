import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/shared/utils/format';

export type CardProps = ComponentPropsWithRef<'div'>;

/** Cards use a border, not a shadow. Plan: Section 5.4. */
export function Card({ className, children, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[var(--radius-card)] border border-line bg-white p-4 text-navy',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
