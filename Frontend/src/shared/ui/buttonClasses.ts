import { cn } from '@/shared/utils/format';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger' | 'onDark';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-green text-white hover:bg-[#096632] active:bg-[#07532a]',
  accent: 'bg-yellow text-navy hover:bg-[#ffd45c] active:bg-[#f2b80f]',
  secondary: 'border border-line bg-white text-navy hover:border-navy active:bg-ice',
  ghost: 'text-green hover:bg-green-soft',
  danger: 'bg-red text-white hover:bg-[#971f18]',
  onDark: 'border border-white/50 text-white hover:border-white hover:bg-white/10',
};

/** Shared by buttons, links and file inputs that look like buttons. Taller on touch screens. */
export function buttonClasses(variant: ButtonVariant = 'primary', className?: string): string {
  return cn(
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-button)] px-4 py-2 text-center text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:min-h-12',
    variantClasses[variant],
    className,
  );
}
