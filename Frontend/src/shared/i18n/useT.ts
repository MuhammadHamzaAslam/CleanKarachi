import { useCallback } from 'react';
import { useLanguage } from './context';
import type { TranslationKey } from './en';
import { translate } from './translate';

export type TFunction = (key: TranslationKey, vars?: Record<string, string | number>) => string;

/** Returns a translate function bound to the active language. */
export function useT(): TFunction {
  const { language } = useLanguage();
  return useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language],
  );
}
