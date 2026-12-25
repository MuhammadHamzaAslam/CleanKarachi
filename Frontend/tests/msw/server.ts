import { http, type HttpResponseResolver } from 'msw';
import { setupServer } from 'msw/node';

/** Answers for requests that a test does not care about. */
export const defaults = new Map<string, HttpResponseResolver>();

/** Each test registers the endpoints it expects; anything else fails the test. */
export const server = setupServer(
  http.get('http://localhost:4000/api/v1/*', (info) => {
    const { origin, pathname } = new URL(info.request.url);
    return defaults.get(origin + pathname)?.(info);
  }),
);
