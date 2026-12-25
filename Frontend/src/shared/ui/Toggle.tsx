import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';

type ToggleProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & { label: string; hint?: string };

export function Toggle({ label, hint, ...rest }: ToggleProps) {
  const hintId = useId();
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
      <input
        type="checkbox"
        role="switch"
        aria-describedby={hint ? hintId : undefined}
        className="peer sr-only"
        {...rest}
      />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-muted/50 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-green peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green"
      />
      <span className="flex flex-col">
        <span className="font-semibold">{label}</span>
        {hint ? (
          <span id={hintId} className="text-sm text-muted">
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}
