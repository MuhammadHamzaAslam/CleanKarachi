import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient, request, setTokenGetter, setUnauthorizedHandler } from './client';
import { ApiError } from './errors';

const BASE = 'http://localhost:4000/api/v1';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockFetch(impl: (url: string, init?: RequestInit) => Promise<Response>) {
  const fn = vi.fn(impl);
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  setTokenGetter(() => null);
  setUnauthorizedHandler(null);
  vi.unstubAllGlobals();
});

describe('API client', () => {
  it('parses a success envelope and sends query params', async () => {
    const fetchMock = mockFetch(async () =>
      jsonResponse({
        success: true,
        data: { id: 'job-1' },
        meta: { page: 1, limit: 20, hasMore: false },
      }),
    );

    const result = await apiClient.get<{ id: string }>('/jobs/nearby', {
      query: { lat: 24.86, lng: 67, radiusM: 2000, empty: undefined },
    });

    expect(result).toEqual({
      success: true,
      data: { id: 'job-1' },
      meta: { page: 1, limit: 20, hasMore: false },
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe(`${BASE}/jobs/nearby?lat=24.86&lng=67&radiusM=2000`);
    expect(init?.method).toBe('GET');
    expect((init?.headers as Record<string, string>).Accept).toBe('application/json');
    expect((init?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('adds the bearer token when a token getter is registered', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ success: true, data: null }));
    setTokenGetter(() => 'jwt-token');

    await request('/auth/me');

    const [, init] = fetchMock.mock.calls[0] ?? [];
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer jwt-token');
  });

  it('serialises a JSON body with a JSON content type', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ success: true, data: null }));

    await apiClient.post('/auth/login', { email: 'a@x.com' });

    const [, init] = fetchMock.mock.calls[0] ?? [];
    const headers = init?.headers as Record<string, string>;
    expect(init?.method).toBe('POST');
    expect(headers['Content-Type']).toBe('application/json');
    expect(init?.body).toBe(JSON.stringify({ email: 'a@x.com' }));
  });

  it('does not set Content-Type for FormData uploads', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ success: true, data: { id: 'r1' } }));
    const form = new FormData();
    form.append('description', 'Kachra');

    await apiClient.upload('/requests', form);

    const [, init] = fetchMock.mock.calls[0] ?? [];
    const headers = init?.headers as Record<string, string>;
    expect(headers['Content-Type']).toBeUndefined();
    expect(init?.body).toBe(form);
  });

  it('throws ApiError with code, message and details on a failure envelope', async () => {
    mockFetch(async () =>
      jsonResponse(
        {
          success: false,
          error: {
            code: 'JOB_ALREADY_CLAIMED',
            message: 'Kisi aur ne le liya',
            details: [{ field: 'jobId' }],
          },
        },
        409,
      ),
    );

    const error = await request('/jobs/1/claim', { method: 'POST' }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: 'JOB_ALREADY_CLAIMED',
      message: 'Kisi aur ne le liya',
      details: [{ field: 'jobId' }],
    });
  });

  it('maps a non-JSON 500 response to INTERNAL_ERROR', async () => {
    mockFetch(async () => new Response('server exploded', { status: 500 }));

    await expect(request('/heat')).rejects.toMatchObject({
      status: 500,
      code: 'INTERNAL_ERROR',
    });
  });

  it('maps a 200 response without a valid envelope to INVALID_RESPONSE', async () => {
    mockFetch(async () => jsonResponse({ hello: 'world' }));

    await expect(request('/heat')).rejects.toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });

  it('maps a fetch rejection to a NETWORK ApiError with status 0', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch');
    });

    await expect(request('/heat')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK',
    });
  });

  it('aborts the request and throws TIMEOUT when the timeout elapses', async () => {
    mockFetch(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    await expect(request('/heat', { timeoutMs: 10 })).rejects.toMatchObject({
      status: 0,
      code: 'TIMEOUT',
    });
  });

  it('calls the unauthorized handler on 401 and throws UNAUTHENTICATED', async () => {
    mockFetch(async () => new Response(null, { status: 401 }));
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    await expect(request('/auth/me')).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHENTICATED',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('returns an empty success envelope for 204 responses', async () => {
    mockFetch(async () => new Response(null, { status: 204 }));

    await expect(apiClient.delete('/auth/logout')).resolves.toEqual({
      success: true,
      data: undefined,
    });
  });
});
