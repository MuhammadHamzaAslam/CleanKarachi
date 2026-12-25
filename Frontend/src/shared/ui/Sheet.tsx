import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';
import { Button } from './Button';

type SheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Wider, for forms with a map. */
  wide?: boolean;
};

/**
 * Bottom sheet on phones, centred dialog on larger screens. Built on the native dialog
 * element, which traps focus, closes on Escape and returns focus to the opener.
 */
export function Sheet({ open, title, onClose, children, wide = false }: SheetProps) {
  const t = useT();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'mx-auto mb-0 mt-auto max-h-[90dvh] w-full overflow-y-auto rounded-t-[var(--radius-card)] bg-white p-0 text-navy shadow-[var(--shadow-sheet)] backdrop:bg-navy-deep/60 sm:mb-auto sm:rounded-[var(--radius-card)]',
        wide ? 'max-w-3xl' : 'max-w-lg',
      )}
    >
      {open ? (
        <div className="flex flex-col gap-4 p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId}>{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-button)] hover:bg-ice"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

type ConfirmSheetProps = SheetProps & {
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
  danger?: boolean;
  onConfirm: () => void;
};

export function ConfirmSheet({
  confirmLabel,
  cancelLabel,
  loading = false,
  danger = false,
  onConfirm,
  children,
  ...sheet
}: ConfirmSheetProps) {
  const t = useT();
  return (
    <Sheet {...sheet}>
      {children}
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" disabled={loading} onClick={sheet.onClose}>
          {cancelLabel ?? t('common.cancel')}
        </Button>
      </div>
    </Sheet>
  );
}
