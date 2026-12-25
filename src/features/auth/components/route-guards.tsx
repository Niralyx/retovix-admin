import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ServerUnreachablePage } from '@/app/pages/StatusPages';
import { ROUTES } from '@/config/routes';
import { useAuth } from '../hooks/auth-context';
import { safePath } from '../utils/safe-path';

/** Signed-in people only. */
export function ProtectedRoute({ loader }: { loader: ReactNode }) {
  const { status, retry } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (status === 'loading') return loader;
  if (status === 'error') return <ServerUnreachablePage onRetry={retry} />;
  if (status === 'signedOut') return <Navigate to={ROUTES.login} replace state={{ from: pathname + search + hash }} />;
  return <Outlet />;
}

/** The login page: signed-in people go back to where they came from. */
export function GuestRoute({ loader }: { loader: ReactNode }) {
  const { status } = useAuth();
  const state = useLocation().state as { from?: unknown } | null;
  if (status === 'loading') return loader;
  if (status === 'signedIn') return <Navigate to={safePath(state?.from)} replace />;
  return <Outlet />;
}
