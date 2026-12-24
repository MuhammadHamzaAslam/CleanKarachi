import { cn } from '@/shared/utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-green text-white hover:bg-green/90 active:bg-green/80',
  secondary: 'border border-navy bg-white text-navy hover:bg-ice',
  ghost: 'text-green hover:bg-green/10',
};

/** Shared by buttons, links and file inputs that look like buttons. */
export function buttonClasses(variant: ButtonVariant = 'primary', className?: string): string {
  return cn(
    'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-button)] px-4 py-2 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    variantClasses[variant],
    className,
  );
}
