import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/format';
import { ToastContext, type ToastTone } from './toastContext';

const VISIBLE_MS = 5000;

type ToastItem = { id: number; message: string; tone: ToastTone };

/** Shows one message at a time over the header, in a live region that is always mounted. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);

  const show = useCallback((message: string, tone: ToastTone = 'success') => {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message, tone }));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const Icon = toast?.tone === 'error' ? AlertTriangle : CheckCircle2;

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-2 z-40 flex justify-center px-4"
      >
        {toast ? (
          <div
            key={toast.id}
            className={cn(
              'flex max-w-[608px] items-center gap-2 rounded-[var(--radius-button)] px-4 py-3 text-base font-semibold text-white shadow-[var(--shadow-sheet)]',
              toast.tone === 'error' ? 'bg-red' : 'bg-navy',
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {toast.message}
          </div>
        ) : null}
      </div>
    </ToastContext>
  );
}
