import { en } from './en';
import type { Dictionary, TranslationKey } from './en';
import { DEFAULT_LANGUAGE, type Language } from './context';
import { romanUr } from './romanUr';

export const dictionaries: Record<Language, Dictionary> = {
  en,
  'roman-ur': romanUr,
};

/** Translate a key with simple {{name}} interpolation. */
export function translate(
  language: Language,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let text = dictionaries[language]?.[key] ?? en[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{{${name}}}`, String(value));
    }
  }
  return text;
}

export function resolveLanguage(value: string | null | undefined): Language {
  return value === 'en' || value === 'roman-ur' ? value : DEFAULT_LANGUAGE;
}
