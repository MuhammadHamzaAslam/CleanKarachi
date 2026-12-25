import { ChevronDown } from 'lucide-react';
import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/shared/utils/format';

type SelectFieldProps = ComponentPropsWithRef<'select'> & {
  label: string;
  options: Array<{ value: string; label: string }>;
  hideLabel?: boolean;
};

export function SelectField({
  label,
  options,
  hideLabel,
  id,
  className,
  ...rest
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={fieldId}
        className={hideLabel ? 'sr-only' : 'text-sm font-semibold text-navy'}
      >
        {label}
      </label>
      <span className="relative block">
        <select
          id={fieldId}
          className="min-h-11 w-full cursor-pointer appearance-none rounded-[var(--radius-button)] border border-line bg-white py-2 pl-3 pr-10 text-base font-semibold text-navy hover:border-navy pointer-coarse:min-h-12"
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      </span>
    </div>
  );
}
