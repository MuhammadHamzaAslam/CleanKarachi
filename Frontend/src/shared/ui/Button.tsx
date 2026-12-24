import { Loader2 } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/shared/utils/format';
import { buttonClasses, type ButtonVariant } from './buttonClasses';

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant;
  loading?: boolean;
  fullWidth?: boolean;
};

/** Big touch target (48px). Loading blocks double taps. Plan: Section 5.5. */
export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, cn(fullWidth && 'w-full', className))}
      {...rest}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
