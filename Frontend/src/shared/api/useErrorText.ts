import { useCallback } from 'react';
import { en, useT, type TranslationKey } from '@/shared/i18n';
import { isApiError } from './errors';

/** Turns any error into a message the user can act on (Section 7.9). */
export function useErrorText(): (error: unknown) => string {
  const t = useT();
  return useCallback(
    (error: unknown) => {
      const key = `errors.${isApiError(error) ? error.code : 'UNKNOWN'}`;
      return t(key in en ? (key as TranslationKey) : 'errors.UNKNOWN');
    },
    [t],
  );
}
