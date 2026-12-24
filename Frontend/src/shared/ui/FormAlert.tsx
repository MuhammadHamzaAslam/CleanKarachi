import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

/** An error about the whole form or action, announced when it appears. */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-[var(--radius-button)] border border-red/40 bg-white p-3 text-base font-semibold text-red"
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}
