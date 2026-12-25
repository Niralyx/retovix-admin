import { useForm } from 'react-hook-form';
import { Form, FormActions, FormField } from '@/components/form';
import { DatePicker } from '@/components/ui/fields';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { todayIso } from '@/utils/date';
import { usePublishRelease } from '../hooks/useReleases';
import type { Release } from '../services/releases.service';

/** Tells every shop about the version. There is no way back, so it asks. */
export function PublishDialog({ release, onClose, onPublished }: { release: Release; onClose: () => void; onPublished: () => void }) {
  const publish = usePublishRelease(release.id);
  const today = todayIso();
  const form = useForm<{ releaseDate: string | null }>({ defaultValues: { releaseDate: today } });
  return (
    <Modal
      open onClose={onClose} busy={publish.isPending} title={`Publish version ${release.number}`}
      description="Everyone who has an account is told about it once. Publish only when this version is running for the shops. A published version can be corrected or hidden, but not taken back."
    >
      <Form
        form={form}
        onSubmit={async ({ releaseDate }) => {
          await publish.mutateAsync(releaseDate ?? today);
          toast.success(`Version ${release.number} is published.`);
          onPublished();
        }}
      >
        <FormField control={form.control} name="releaseDate" rules={{ required: 'Choose a date' }} render={(field) => <DatePicker {...field} label="Release date" max={today} required />} />
        <FormActions submitLabel="Publish" onCancel={onClose} />
      </Form>
    </Modal>
  );
}
