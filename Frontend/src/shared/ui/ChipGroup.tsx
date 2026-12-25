import { Check } from 'lucide-react';
import { cn } from '@/shared/utils/format';

export type ChipOption<T extends string> = { value: T; label: string };

export type ChipGroupProps<T extends string> = {
  label: string;
  options: Array<ChipOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
};

/** Single-select chip row, used for categories and filters (Section 5.5). */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[var(--radius-button)] border px-3 py-1.5 text-base pointer-coarse:min-h-12 font-semibold transition-colors',
              selected
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-white text-navy hover:border-navy',
            )}
          >
            {selected ? <Check className="size-4" aria-hidden="true" /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
