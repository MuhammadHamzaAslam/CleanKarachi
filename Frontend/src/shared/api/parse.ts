import type { z } from 'zod';
import type { ApiOk, Meta } from './envelope';
import { API_ERROR_CODES, ApiError } from './errors';

export type Page<T> = { items: T[]; meta: Meta };

/** Validates response data. A mismatch becomes an ApiError, never a crash in a component. */
export function parseData<T>(schema: z.ZodType<T>, response: ApiOk<unknown>): T {
  const result = schema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(200, API_ERROR_CODES.invalidResponse, 'Response did not match the contract');
  }
  return result.data;
}

export function parsePage<T>(schema: z.ZodType<T[]>, response: ApiOk<unknown>): Page<T> {
  const items = parseData(schema, response);
  return { items, meta: response.meta ?? { page: 1, limit: items.length, hasMore: false } };
}
