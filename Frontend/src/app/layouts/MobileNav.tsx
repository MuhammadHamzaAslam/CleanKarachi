import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import type { User } from '@/features/auth';
import { useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';
import { BOTTOM_ITEMS, REPORT } from './navigation';
import { Sidebar } from './Sidebar';

/** The whole navigation behind one button, for phones and tablets. */
export function MenuDrawer({ user }: { user: User }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('nav.openMenu')}
        className="-ml-2 inline-flex size-12 cursor-pointer items-center justify-center rounded-[var(--radius-button)] hover:bg-ice"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label={t('nav.menu')}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        className="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-navy-deep p-0 backdrop:bg-navy-deep/60"
      >
        {open ? (
          <div className="on-dark relative h-full">
            <Sidebar user={user} onNavigate={() => setOpen(false)} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('common.close')}
              className="absolute right-2 top-3 inline-flex size-12 cursor-pointer items-center justify-center rounded-[var(--radius-button)] text-white hover:bg-white/10"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

/** Section 6.1. Reporting is the main action, so it is the only filled item. */
export function BottomNav() {
  const t = useT();
  return (
    <nav
      aria-label={t('nav.quick')}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-bar)]"
    >
      <ul className="mx-auto grid max-w-[640px] grid-cols-5">
        {BOTTOM_ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-xs font-semibold leading-tight',
                  isActive ? 'text-green' : 'text-muted hover:text-navy',
                )
              }
            >
              <span
                className={cn(
                  'inline-flex items-center justify-center',
                  to === REPORT.to ? 'size-9 rounded-full bg-green text-white' : 'size-6',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {t(label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
