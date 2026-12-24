import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { cn } from '@/shared/utils/format';

export type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

/** Every list needs one (Section 5.5). */
export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 rounded-[var(--radius-card)] border border-dashed border-line bg-white px-4 py-8 text-center',
        className,
      )}
    >
      <Inbox className="size-8 text-muted" aria-hidden="true" />
      <p className="font-display text-lg font-semibold text-navy">{title}</p>
      {description ? <p className="max-w-sm text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
  retryLabel: string;
  className?: string;
};

/** Every query needs one (Section 5.5). */
export function ErrorState({ message, onRetry, retryLabel, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-red/30 bg-white px-4 py-6 text-center',
        className,
      )}
    >
      <AlertTriangle className="size-7 text-red" aria-hidden="true" />
      <p className="text-base font-semibold text-navy">{message}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
