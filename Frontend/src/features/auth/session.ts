import { setTokenGetter } from '@/shared/api/client';
import { sessionSchema, type Session } from './schemas';

const STORAGE_KEY = 'saaf-karachi.session';

function readStored(): Session | null {
  try {
    const parsed = sessionSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

let current: Session | null = readStored();
const listeners = new Set<() => void>();

// Registered at import, so even the first query on page load sends the token.
setTokenGetter(() => current?.accessToken ?? null);

function update(session: Session | null): void {
  current = session;
  listeners.forEach((listener) => listener());
}

/** Another tab may have written a newer session than the one in memory. */
export function getLatestSession(): Session | null {
  return readStored() ?? current;
}

export function getSession(): Session | null {
  return current;
}

export function saveSession(session: Session | null): void {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked. The session then lasts until the tab closes.
  }
  update(session);
}

export function subscribeToSession(listener: () => void): () => void {
  // Follows a login or logout made in another tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) update(readStored());
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}
