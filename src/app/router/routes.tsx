import { Navigate, Outlet, type RouteObject } from 'react-router-dom';
import { ConsoleLayout } from '@/app/layouts/ConsoleLayout';
import { NotFoundPage, RouteErrorPage } from '@/app/pages/StatusPages';
import { ActivityLine, PageLoader } from '@/components/ui/loader';
import { ROUTES } from '@/config/routes';
import { GuestRoute, ProtectedRoute } from '@/features/auth';

/** The whole tree: who may open what, and which frame is around it. Every page is loaded on demand. */
export const routes: RouteObject[] = [
  {
    HydrateFallback: () => null,
    element: <><ActivityLine /><Outlet /></>,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestRoute loader={<PageLoader />} />,
        children: [{ path: ROUTES.login, lazy: async () => ({ Component: (await import('@/features/auth/pages/LoginPage')).LoginPage }) }],
      },
      {
        element: <ProtectedRoute loader={<PageLoader />} />,
        children: [
          {
            element: <ConsoleLayout />,
            children: [
              { path: ROUTES.home, element: <Navigate to={ROUTES.shops} replace /> },
              { path: ROUTES.shops, lazy: async () => ({ Component: (await import('@/features/shops/pages/ShopsPage')).ShopsPage }) },
              {
                path: ROUTES.shop,
                lazy: async () => ({ Component: (await import('@/features/shops/pages/ShopPage')).ShopPage }),
                children: [
                  { index: true, lazy: async () => ({ Component: (await import('@/features/shops/pages/ShopOverview')).ShopOverview }) },
                  { path: ROUTES.shopSales, lazy: async () => ({ Component: (await import('@/features/shops/pages/ShopSales')).ShopSales }) },
                  { path: ROUTES.shopActivity, lazy: async () => ({ Component: (await import('@/features/shops/pages/ShopActivity')).ShopActivity }) },
                ],
              },
              { path: ROUTES.releases, lazy: async () => ({ Component: (await import('@/features/releases/pages/ReleasesPage')).ReleasesPage }) },
              { path: ROUTES.newRelease, lazy: async () => ({ Component: (await import('@/features/releases/pages/ReleaseFormPage')).NewReleasePage }) },
              { path: ROUTES.release, lazy: async () => ({ Component: (await import('@/features/releases/pages/ReleaseFormPage')).ReleasePage }) },
              { path: ROUTES.activity, lazy: async () => ({ Component: (await import('@/features/activity/pages/ActivityPage')).ActivityPage }) },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];
