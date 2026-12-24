import type { ReactNode } from 'react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { StatusIllustration, type StatusKind } from '@/components/shared/states/StatusIllustration';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';

const primaryBtn =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md bg-danger px-4 text-sm font-medium text-on-danger hover:bg-danger-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const outlineBtn =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md border border-control-line bg-surface px-4 text-sm font-medium text-foreground hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

interface StatusViewProps {
  kind: StatusKind;
  code?: string | number;
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  fullScreen?: boolean;
}

export function StatusView({ kind, code, title, description, actions, fullScreen = false }: StatusViewProps) {
  return (
    <div
      role="alert"
      className={`relative grid w-full place-items-center overflow-hidden bg-page p-4 sm:p-6 ${
        fullScreen ? 'min-h-dvh' : 'min-h-full py-12'
      }`}
    >
      <title>{`${title} · ${appConfig.name}`}</title>
      {fullScreen && (
        <>
          <img
            src="/images/auth-top-bg.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-1/2 z-0 max-h-[26vh] w-full min-w-[960px] -translate-x-1/2 select-none object-cover object-top opacity-80 md:left-0 md:translate-x-0"
          />
          <img
            src="/images/auth-street-bg.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed bottom-0 left-1/2 z-0 max-h-[28vh] w-full min-w-[960px] -translate-x-1/2 select-none object-cover object-bottom opacity-80 md:left-0 md:translate-x-0"
          />
        </>
      )}
      <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center rounded-md border border-line bg-surface p-6 text-center">
        <StatusIllustration kind={kind} className="h-28 w-auto sm:h-32" />
        {code !== undefined && (
          <p className="mt-4 rounded-md border border-danger/25 bg-primary-subtle px-2.5 py-0.5 font-mono text-xs font-semibold tracking-wider text-danger">
            ERROR {code}
          </p>
        )}
        <h1 className="mt-3 text-xl font-semibold text-foreground sm:text-2xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">{description}</p>
        {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <StatusView
      fullScreen
      kind="notFound"
      code="404"
      title="Page not found"
      description="The address may be wrong, or the page was moved or deleted."
      actions={
        <Link to={ROUTES.home} className={primaryBtn}>
          Go to the start page
        </Link>
      }
    />
  );
}

export function ForbiddenPage() {
  return (
    <StatusView
      fullScreen
      kind="forbidden"
      code="403"
      title="No access"
      description="You do not have permission to see this owner console page."
      actions={
        <Link to={ROUTES.home} className={primaryBtn}>
          Go to the start page
        </Link>
      }
    />
  );
}

export function RouteErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <StatusView
      fullScreen
      kind={offline ? 'offline' : 'error'}
      code={offline ? undefined : isRouteErrorResponse(error) ? error.status : '500'}
      title={offline ? 'You are offline' : 'Something went wrong'}
      description={
        offline ? 'Check your connection, then try again.' : 'This page could not be shown. Try reloading the console.'
      }
      actions={
        <>
          <button type="button" className={primaryBtn} onClick={() => location.reload()}>
            Try again
          </button>
          <a href={ROUTES.home} className={outlineBtn}>
            Go to the start page
          </a>
        </>
      }
    />
  );
}
