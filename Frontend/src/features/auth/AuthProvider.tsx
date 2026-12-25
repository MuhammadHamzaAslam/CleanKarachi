import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { setUnauthorizedHandler } from '@/shared/api/client';
import { authKeys } from '@/shared/api/queryKeys';
import { setLastLocation } from '@/shared/device/lastLocation';
import { useT } from '@/shared/i18n';
import { useToast } from '@/shared/ui';
import { getMe, logout } from './api';
import { AuthContext, type AuthContextValue } from './context';
import type { Session } from './schemas';
import './refresh';
import { getLatestSession, getSession, saveSession, subscribeToSession } from './session';

const ME_STALE_MS = 5 * 60_000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const t = useT();
  const session = useSyncExternalStore(subscribeToSession, getSession);

  const me = useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => getMe(signal),
    enabled: session !== null,
    staleTime: ME_STALE_MS,
  });

  const signIn = useCallback(
    (next: Session) => {
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, next.user);
      saveSession(next);
    },
    [queryClient],
  );

  const endLocally = useCallback(() => {
    saveSession(null);
    queryClient.clear();
    setLastLocation(null);
    try {
      sessionStorage.clear(); // Holds only this app's report draft.
    } catch {
      // Storage can be blocked; then there is no draft either.
    }
  }, [queryClient]);

  /** The server is told first, but the user is signed out here whatever it answers. */
  const signOut = useCallback(async () => {
    const latest = getLatestSession();
    try {
      if (latest) await logout(latest.refreshToken);
    } catch {
      // Offline or already ended. The refresh token then expires by itself.
    }
    endLocally();
  }, [endLocally]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!getSession()) return;
      endLocally();
      showToast(t('errors.UNAUTHENTICATED'), 'error');
    });
    return () => setUnauthorizedHandler(null);
  }, [endLocally, showToast, t]);

  const user = session ? (me.data ?? session.user) : null;
  const value = useMemo<AuthContextValue>(
    () => ({ user, isCitizen: user?.role === 'CITIZEN', signIn, signOut }),
    [user, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
