import { cn } from '@/shared/utils/format';

export type SkeletonProps = {
  lines?: number;
  label: string;
  className?: string;
};

/** Loading placeholder. Announces itself to screen readers once. */
export function Skeleton({ lines = 3, label, className }: SkeletonProps) {
  return (
    <div role="status" aria-label={label} className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={cn(
            'h-4 animate-pulse rounded bg-line/60',
            index === lines - 1 ? 'w-2/3' : 'w-full',
          )}
        />
      ))}
    </div>
  );
}
