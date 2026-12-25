import { setSessionRefresher } from '@/shared/api/client';
import { isApiError } from '@/shared/api/errors';
import { refreshTokens } from './api';
import { getLatestSession, saveSession } from './session';

const LOCK_NAME = 'saaf-karachi.refresh';

/** Tabs take turns, because the server ends a login whose token arrives twice (CG-15). */
function oneTabAtATime(work: () => Promise<boolean>): Promise<boolean> {
  return navigator.locks ? navigator.locks.request(LOCK_NAME, work) : work();
}

async function refresh(refusedToken: string): Promise<boolean> {
  const session = getLatestSession();
  if (!session) return false;
  if (session.accessToken !== refusedToken) {
    // Another tab was faster.
    saveSession(session);
    return true;
  }
  try {
    saveSession({ ...session, ...(await refreshTokens(session.refreshToken)) });
    return true;
  } catch (error) {
    if (isApiError(error) && error.status === 401) return false;
    throw error;
  }
}

let running: Promise<boolean> | null = null;

/** Requests that fail together share one refresh. */
setSessionRefresher((refusedToken) => {
  running ??= oneTabAtATime(() => refresh(refusedToken)).finally(() => {
    running = null;
  });
  return running;
});
