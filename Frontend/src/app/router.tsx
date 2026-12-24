import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { GuestOnly } from './guards/GuestOnly';
import { RequireAuth } from './guards/RequireAuth';
import { RequireRole } from './guards/RequireRole';
import { AppLayout } from './layouts/AppLayout';
import { HomeScreen } from './screens/HomeScreen';
import { NotFoundScreen, RouteErrorScreen } from './screens/SystemScreens';

/**
 * Route table (Section 6.2). Only screens whose backend endpoints exist are here:
 * /heat arrives with SK-5. Screens load on demand.
 */
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteErrorScreen />,
    // Shown while the first lazy screen loads.
    hydrateFallbackElement: <div className="min-h-dvh" />,
    children: [
      { index: true, element: <HomeScreen /> },
      {
        element: <GuestOnly />,
        children: [
          {
            path: 'login',
            lazy: async () => ({
              Component: (await import('@/features/auth/screens/LoginScreen')).LoginScreen,
            }),
          },
          {
            path: 'register',
            lazy: async () => ({
              Component: (await import('@/features/auth/screens/RegisterScreen')).RegisterScreen,
            }),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'profile',
            lazy: async () => ({
              Component: (await import('@/features/auth/screens/ProfileScreen')).ProfileScreen,
            }),
          },
          {
            element: <RequireRole role="CITIZEN" />,
            children: [
              {
                path: 'report',
                lazy: async () => ({
                  Component: (await import('@/features/requests/screens/ReportScreen'))
                    .ReportScreen,
                }),
              },
              {
                path: 'activity',
                lazy: async () => ({
                  Component: (await import('./screens/ActivityScreen')).ActivityScreen,
                }),
              },
              {
                path: 'activity/reports/:id',
                lazy: async () => ({
                  Component: (await import('@/features/requests/screens/ReportDetailScreen'))
                    .ReportDetailScreen,
                }),
              },
              {
                path: 'cleanups',
                lazy: async () => ({
                  Component: (await import('@/features/jobs/screens/NearbyJobsScreen'))
                    .NearbyJobsScreen,
                }),
              },
              {
                path: 'cleanups/:id',
                lazy: async () => ({
                  Component: (await import('@/features/jobs/screens/JobDetailScreen'))
                    .JobDetailScreen,
                }),
              },
              {
                path: 'cleanups/:id/done',
                lazy: async () => ({
                  Component: (await import('@/features/jobs/screens/MarkDoneScreen'))
                    .MarkDoneScreen,
                }),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundScreen /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
