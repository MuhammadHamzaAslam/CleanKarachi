import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/shared/utils/format';

export type TextAreaProps = ComponentPropsWithRef<'textarea'> & {
  label: string;
  error?: string;
  hint?: string;
};

export function TextArea({ label, error, hint, id, className, rows = 4, ...rest }: TextAreaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={fieldId} className="text-sm font-semibold text-navy">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(
          'w-full resize-y rounded-[var(--radius-button)] border bg-white px-3 py-2 text-base text-navy placeholder:text-muted/70 disabled:bg-ice disabled:opacity-70',
          error ? 'border-red' : 'border-line hover:border-muted',
        )}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm font-semibold text-red">
          {error}
        </p>
      ) : null}
    </div>
  );
}
