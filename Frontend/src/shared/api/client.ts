import { env } from '@/shared/config/env';
import { isApiFail, isApiOk, type ApiOk } from './envelope';
import { API_ERROR_CODES, ApiError } from './errors';

/**
 * Shared API client. Plan: Section 7.3.
 * - Base URL comes from env.ts.
 * - JSON and FormData bodies. FormData never gets a manual Content-Type.
 * - Timeout by AbortController: normal 15s, upload 60s.
 * - Envelope parsed here; failures throw ApiError.
 * - 401 notifies the registered session handler.
 * Auth (FE-2) registers the token getter and the 401 handler.
 */

export type QueryValue = string | number | boolean | null | undefined;

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON-serialisable body, or FormData for uploads. */
  body?: unknown;
  query?: Record<string, QueryValue>;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
};

export const TIMEOUT_MS = {
  normal: 15_000,
  upload: 60_000,
  ai: 20_000,
} as const;

type TokenGetter = () => string | null;
type UnauthorizedHandler = () => void;

let getAccessToken: TokenGetter = () => null;
let onUnauthorized: UnauthorizedHandler | null = null;

export function setTokenGetter(getter: TokenGetter): void {
  getAccessToken = getter;
}

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const base = path.startsWith('/') ? path : `/${path}`;
  const url = `${env.apiBaseUrl}${base}`;
  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiOk<T>> {
  const {
    method = 'GET',
    body,
    query,
    headers: extraHeaders,
    timeoutMs = TIMEOUT_MS.normal,
    signal,
  } = options;

  const headers: Record<string, string> = { Accept: 'application/json', ...extraHeaders };
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let requestBody: BodyInit | undefined;
  if (body instanceof FormData) {
    // Let the browser set the multipart boundary. Never set Content-Type by hand.
    requestBody = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const abortFromCaller = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', abortFromCaller, { once: true });
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: requestBody,
      signal: controller.signal,
      credentials: 'same-origin',
    });
  } catch (error) {
    if (timedOut) {
      throw new ApiError(0, API_ERROR_CODES.timeout, 'Request timed out');
    }
    if (signal?.aborted) {
      throw new ApiError(0, API_ERROR_CODES.network, 'Request cancelled');
    }
    const detail = error instanceof Error ? error.message : 'Network request failed';
    throw new ApiError(0, API_ERROR_CODES.network, detail);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }

  const payload = await parseBody(response);

  if (response.status === 401) {
    onUnauthorized?.();
    if (isApiFail(payload)) {
      const details = payload.error.details ?? [];
      throw new ApiError(401, payload.error.code, payload.error.message, details);
    }
    throw new ApiError(401, API_ERROR_CODES.unauthenticated, 'Session expired');
  }

  if (!response.ok) {
    if (isApiFail(payload)) {
      const details = payload.error.details ?? [];
      throw new ApiError(response.status, payload.error.code, payload.error.message, details);
    }
    throw new ApiError(
      response.status,
      response.status >= 500 ? API_ERROR_CODES.internal : API_ERROR_CODES.invalidResponse,
      `Request failed with status ${response.status}`,
    );
  }

  if (isApiOk<T>(payload)) {
    return payload;
  }

  if (response.status === 204) {
    return { success: true, data: undefined as T };
  }

  throw new ApiError(
    response.status,
    API_ERROR_CODES.invalidResponse,
    'Server response did not match the API envelope',
  );
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
  upload: <T>(
    path: string,
    formData: FormData,
    options?: Omit<RequestOptions, 'method' | 'body' | 'timeoutMs'>,
  ) =>
    request<T>(path, { ...options, method: 'POST', body: formData, timeoutMs: TIMEOUT_MS.upload }),
};
