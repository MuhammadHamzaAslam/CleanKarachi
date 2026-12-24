/** API response envelope. Plan: Section 7.1. */

export type Meta = { page: number; limit: number; hasMore: boolean };

export type ApiOk<T> = { success: true; data: T; meta?: Meta };

export type ApiFail = {
  success: false;
  error: { code: string; message: string; details?: unknown[] };
};

export type ApiEnvelope<T> = ApiOk<T> | ApiFail;

export function isApiOk<T>(value: unknown): value is ApiOk<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    (value as { success: unknown }).success === true &&
    'data' in value
  );
}

export function isApiFail(value: unknown): value is ApiFail {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { success?: unknown; error?: unknown };
  if (
    candidate.success !== false ||
    typeof candidate.error !== 'object' ||
    candidate.error === null
  ) {
    return false;
  }
  const error = candidate.error as { code?: unknown; message?: unknown };
  return typeof error.code === 'string' && typeof error.message === 'string';
}
