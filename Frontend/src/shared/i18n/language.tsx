import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_LANGUAGE,
  LanguageContext,
  type Language,
  type LanguageContextValue,
} from './context';
import { resolveLanguage } from './translate';

const STORAGE_KEY = 'saaf-karachi.language';

function readStoredLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    return resolveLanguage(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

/** Stores the active language on the device. Roman Urdu stays left to right. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    // Roman Urdu is left to right, like English. Never set dir="rtl".
    document.documentElement.lang = language === 'roman-ur' ? 'ur-Latn' : 'en';
    document.documentElement.dir = 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage can be blocked in private mode. The app still works.
    }
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => (current === 'roman-ur' ? 'en' : 'roman-ur'));
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, toggleLanguage }),
    [language, setLanguage, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
