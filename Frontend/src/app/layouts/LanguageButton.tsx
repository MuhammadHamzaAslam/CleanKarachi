import { Languages } from 'lucide-react';
import { useLanguage, useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';

/** The accessible name starts with the visible text, which is the language it switches to. */
export function LanguageButton({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const { language, toggleLanguage } = useLanguage();
  const next = t(language === 'roman-ur' ? 'nav.languageEnglish' : 'nav.languageRomanUrdu');
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={`${next}, ${t('nav.switchLanguage')}`}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] px-3 text-sm font-semibold hover:bg-ice',
      )}
    >
      <Languages className="size-4" aria-hidden="true" />
      <span className={cn(compact && 'max-sm:hidden')}>{next}</span>
    </button>
  );
}
