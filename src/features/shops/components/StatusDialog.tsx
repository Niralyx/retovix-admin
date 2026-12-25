import { useForm } from 'react-hook-form';
import { Form, FormActions, FormField } from '@/components/form';
import { Textarea } from '@/components/ui/fields';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { useReopenShop, useSuspendShop } from '../hooks/useShops';
import type { Shop } from '../services/shops.service';

export const reasonRule = { validate: (value: string) => Boolean(value.trim()) || 'Write down the reason' };

/** Suspends the shop, or opens a suspended one again. */
export function StatusDialog({ shop, onClose }: { shop: Shop; onClose: () => void }) {
  const suspend = useSuspendShop(shop.id);
  const reopen = useReopenShop(shop.id);
  const closed = shop.status === 'suspended';
  const { mutateAsync, isPending } = closed ? reopen : suspend;
  const form = useForm({ defaultValues: { reason: '' } });
  return (
    <Modal
      open onClose={onClose} busy={isPending} title={closed ? `Open ${shop.name} again` : `Suspend ${shop.name}`}
      description={closed ? 'The owner and the staff can work again at once. The owner gets an email.' : 'Nobody of the shop can bill or open it from now on. Its data stays. The owner gets an email with the reason.'}
    >
      <Form
        form={form}
        onSubmit={async ({ reason }) => {
          await mutateAsync(reason.trim());
          toast.success(closed ? `${shop.name} is open again.` : `${shop.name} is suspended.`);
          onClose();
        }}
      >
        <FormField control={form.control} name="reason" rules={reasonRule} render={(field) => <Textarea {...field} label="Reason" placeholder={closed ? 'e.g. The payment arrived' : 'e.g. The plan was not paid'} helperText={closed ? 'Only for our own record.' : 'The owner reads this in the email.'} maxLength={300} rows={3} required />} />
        <FormActions submitLabel={closed ? 'Open Again' : 'Suspend Shop'} onCancel={onClose} />
      </Form>
    </Modal>
  );
}
