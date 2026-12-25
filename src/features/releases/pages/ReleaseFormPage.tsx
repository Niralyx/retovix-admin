import { ArrowLeft } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { generatePath, Link, useNavigate, useParams } from 'react-router-dom';
import { useConfirm } from '@/components/shared/confirm';
import { AsyncView } from '@/components/shared/states';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';
import { getErrorMessage } from '@/services/api-error';
import { PublishDialog } from '../components/PublishDialog';
import { ReleaseForm } from '../components/ReleaseForm';
import { ReleaseStatusBadge } from '../components/ReleaseStatusBadge';
import { useDeleteRelease, useRelease, useSaveRelease } from '../hooks/useReleases';
import type { Release, ReleaseRequest } from '../services/releases.service';
import { NEW_RELEASE } from '../utils/release-text';

const tidy = (request: ReleaseRequest): ReleaseRequest => ({
  number: request.number.trim(), name: request.name.trim(), description: request.description.trim(), status: request.status, releaseDate: request.releaseDate, expected: request.expected.trim(),
  priority: request.priority, visible: request.visible, entries: request.entries.map(({ category, text }) => ({ category, text: text.trim() })),
});

export function NewReleasePage() {
  const navigate = useNavigate();
  const save = useSaveRelease();
  return (
    <Frame title="New Version">
      <ReleaseForm
        initial={NEW_RELEASE} onCancel={() => void navigate(ROUTES.releases)}
        onSave={async (request) => {
          const { id, number } = await save.mutateAsync(tidy(request));
          toast.success(`Version ${number} is saved.`);
          await navigate(generatePath(ROUTES.release, { releaseId: id }), { replace: true });
        }}
      />
    </Frame>
  );
}

export function ReleasePage() {
  const { releaseId = '' } = useParams();
  const release = useRelease(releaseId);
  return (
    <Frame title={release.data ? `Version ${release.data.number}` : 'Version'} release={release.data}>
      <AsyncView data={release.data} isLoading={release.isLoading} error={release.error && getErrorMessage(release.error)} onRetry={() => void release.refetch()}>
        {(open) => <Edit key={open.updatedAt} release={open} />}
      </AsyncView>
    </Frame>
  );
}

function Edit({ release }: { release: Release }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const save = useSaveRelease(release.id);
  const remove = useDeleteRelease(release.id);
  const [publishing, setPublishing] = useState(false);
  const back = () => void navigate(ROUTES.releases);
  const askDelete = () => void confirm({
    title: `Delete version ${release.number}?`, message: 'It disappears from the upcoming versions of every shop.', confirmLabel: 'Delete', variant: 'danger',
    onConfirm: async () => {
      await remove.mutateAsync(undefined);
      toast.success(`Version ${release.number} is deleted.`);
      back();
    },
  });
  return (
    <>
      <ReleaseForm
        initial={tidy(release)} onCancel={back}
        onSave={async (request) => {
          await save.mutateAsync(tidy(request));
          toast.success(`Version ${request.number} is saved.`);
          back();
        }}
        actions={release.status !== 'released' && (
          <>
            <Button type="button" variant="outline" className="sm:ms-auto" onClick={() => setPublishing(true)}>Publish</Button>
            <Button type="button" variant="ghost" className="text-danger" onClick={askDelete}>Delete</Button>
          </>
        )}
      />
      {publishing && <PublishDialog release={release} onClose={() => setPublishing(false)} onPublished={back} />}
    </>
  );
}

function Frame({ title, release, children }: { title: string; release?: Release | undefined; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`${title} · ${appConfig.name}`}</title>
      <header className="border-b border-line px-4 py-3 md:px-6">
        <Link to={ROUTES.releases} className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"><ArrowLeft aria-hidden className="size-4" />All releases</Link>
        <h1 className="mt-1 flex flex-wrap items-center gap-2 text-lg font-medium">{title}{release && <ReleaseStatusBadge status={release.status} />}</h1>
      </header>
      {children}
    </div>
  );
}
