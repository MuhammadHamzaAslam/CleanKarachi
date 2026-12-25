import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import { defaults, server } from './server';

const BASE = 'http://localhost:4000/api/v1';

export const ok = (data: unknown, meta?: object, status = 200) =>
  HttpResponse.json({ success: true, data, ...(meta ? { meta } : {}) }, { status });

export const page = (items: unknown[], meta: object = {}) =>
  ok(items, { page: 1, limit: 20, hasMore: false, ...meta });

export const fail = (status: number, code: string, details: unknown[] = []) =>
  HttpResponse.json(
    { success: false, error: { code, message: 'server text', details } },
    { status },
  );

export function onGet(path: string, resolver: HttpResponseResolver): void {
  server.use(http.get(`${BASE}${path}`, resolver));
}

/** Used only if the test registered nothing for the path, before or after rendering. */
export function onDefaultGet(path: string, resolver: HttpResponseResolver): void {
  defaults.set(`${BASE}${path}`, resolver);
}

export function onPatch(path: string, resolver: HttpResponseResolver): void {
  server.use(http.patch(`${BASE}${path}`, resolver));
}

export function onDelete(path: string, resolver: HttpResponseResolver): void {
  server.use(http.delete(`${BASE}${path}`, resolver));
}

export function onPost(path: string, resolver: HttpResponseResolver): void {
  server.use(http.post(`${BASE}${path}`, resolver));
}
