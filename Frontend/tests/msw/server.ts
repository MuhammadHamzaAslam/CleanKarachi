import { setupServer } from 'msw/node';

/** Each test registers the endpoints it expects; anything else fails the test. */
export const server = setupServer();
