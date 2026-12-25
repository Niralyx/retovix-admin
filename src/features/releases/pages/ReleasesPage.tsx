import { Plus, Rocket } from 'lucide-react';
import { generatePath, Link, useNavigate } from 'react-router-dom';
import { AsyncView, EmptyState } from '@/components/shared/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/services/api-error';
import { ReleaseStatusBadge } from '../components/ReleaseStatusBadge';
import { useReleases } from '../hooks/useReleases';
import { PRIORITY_LABELS, whenText } from '../utils/release-text';

const cell = 'px-3 py-3 text-start align-top first:md:ps-6 last:md:pe-6';

/** Every version, released or planned. Shops read the visible ones. */
export function ReleasesPage() {
  const navigate = useNavigate();
  const releases = useReleases();
  const add = <Button leftIcon={Plus} onClick={() => void navigate(ROUTES.newRelease)}>New Version</Button>;
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`Releases · ${appConfig.name}`}</title>
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 md:px-6">
        <div className="me-auto"><h1 className="text-lg font-medium">Releases</h1><p className="text-sm text-muted">Shops see released versions under What&rsquo;s New, and the others as upcoming.</p></div>
        {add}
      </header>
      <AsyncView
        data={releases.data} isLoading={releases.isLoading} error={releases.error && getErrorMessage(releases.error)} onRetry={() => void releases.refetch()} isEmpty={(list) => list.length === 0}
        empty={<div className="p-4 md:p-6"><EmptyState icon={Rocket} title="No versions yet" description="Plan a version here. Shops are told when you publish it." action={add} /></div>}
      >
        {(list) => (
          <table aria-label="Releases" className="w-full text-sm">
            <thead className="border-b border-line bg-page text-xs text-muted uppercase">
              <tr>
                <th scope="col" className={cell}>Version</th><th scope="col" className={cell}>Status</th><th scope="col" className={cn(cell, 'hidden sm:table-cell')}>Date</th>
                <th scope="col" className={cn(cell, 'hidden md:table-cell')}>Priority</th><th scope="col" className={cn(cell, 'hidden md:table-cell')}>Changes</th>
              </tr>
            </thead>
            <tbody>
              {list.map((release) => (
                <tr key={release.id} className="border-b border-line hover:bg-page">
                  <td className={cn(cell, 'break-words')}>
                    <Link to={generatePath(ROUTES.release, { releaseId: release.id })} className="rounded-md font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">{release.number} {release.name}</Link>
                    <p className="mt-0.5 text-xs text-muted sm:hidden">{whenText(release)}</p>
                  </td>
                  <td className={cell}><span className="flex flex-wrap gap-1.5"><ReleaseStatusBadge status={release.status} />{!release.visible && <Badge variant="warning">Hidden</Badge>}</span></td>
                  <td className={cn(cell, 'hidden sm:table-cell')}>{whenText(release)}</td>
                  <td className={cn(cell, 'hidden md:table-cell')}>{PRIORITY_LABELS[release.priority]}</td>
                  <td className={cn(cell, 'hidden tabular-nums md:table-cell')}>{release.entries.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AsyncView>
    </div>
  );
}
