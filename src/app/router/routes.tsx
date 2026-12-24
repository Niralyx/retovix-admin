import type { RouteObject } from 'react-router-dom';
import { RouteErrorPage } from '@/app/pages/StatusPages';
import { appRoutes } from './app.routes';

/** The whole tree: who may open what, and which frame is around it. */
export const routes: RouteObject[] = [
  {
    HydrateFallback: () => null,
    errorElement: <RouteErrorPage />,
    children: [...appRoutes],
  },
];
