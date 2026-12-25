import { useId } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';

type PanelProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Content that reaches the edges, such as tables and maps. */
  flush?: boolean;
  className?: string;
};

/** A titled block of a dashboard page. */
export function Panel({ title, description, action, children, flush, className }: PanelProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white',
        className,
      )}
    >
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2.5 lg:px-5">
        <div className="min-w-0">
          <h2 id={titleId}>{title}</h2>
          {description ? <p className="text-sm text-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className={cn('min-w-0 flex-1', !flush && 'p-4 lg:p-5')}>{children}</div>
    </section>
  );
}
