import { en, type TranslationKey } from './en';
import type { TFunction } from './useT';

/** Form schemas use translation keys as messages. Server messages have no key. */
export function fieldMessage(t: TFunction, message: string | undefined): string | undefined {
  if (!message) return undefined;
  return t(message in en ? (message as TranslationKey) : 'validation.invalid');
}
