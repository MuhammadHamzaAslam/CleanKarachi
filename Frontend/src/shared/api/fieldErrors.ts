import { isApiError } from './errors';

/** Names of the fields that the server refused, in its `details` (Section 11.3). */
export function serverFieldNames(error: unknown): string[] {
  if (!isApiError(error) || error.code !== 'VALIDATION_ERROR') return [];
  return error.details.flatMap((detail) => {
    const path = (detail as { path?: unknown } | null)?.path;
    return Array.isArray(path) && typeof path[0] === 'string' ? [path[0]] : [];
  });
}
