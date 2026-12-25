import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from '@/app/router';
import { AuthProvider, type User } from '@/features/auth';
import { saveSession } from '@/features/auth/session';
import { createQueryClient } from '@/shared/api/queryClient';
import { setLastLocation, type UserLocation } from '@/shared/device/lastLocation';
import { LanguageProvider } from '@/shared/i18n';
import { ToastProvider } from '@/shared/ui';
import { ok, onDefaultGet, onGet, page } from '../msw/api';
import { heat } from './fixtures';

type Options = { user?: User | null; location?: UserLocation | null };

/** Renders the real routes, guards and providers at a path, in English. */
export function renderApp(path: string, { user = null, location = null }: Options = {}) {
  localStorage.setItem('saaf-karachi.language', 'en');
  saveSession(user ? { accessToken: 'token-1', refreshToken: 'refresh-1', user } : null);
  setLastLocation(location);
  if (user) onGet('/auth/me', () => ok(user));
  // Every page shows the heat, and the dashboards show the map, claims and reports.
  onDefaultGet('/heat', () => ok(heat));
  onDefaultGet('/map/public', () => ok({ points: [] }));
  onDefaultGet('/jobs/claimed', () => page([]));
  onDefaultGet('/requests/mine', () => page([]));
  onDefaultGet('/requests/duplicates', () => ok([]));
  onDefaultGet('/places/nearby', () => page([]));

  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 30_000 } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>,
  );
  const url = () => router.state.location.pathname + router.state.location.search;
  return { router, url, user: userEvent.setup() };
}

export const photoFile = (name = 'garbage.jpg') => new File(['jpeg'], name, { type: 'image/jpeg' });
