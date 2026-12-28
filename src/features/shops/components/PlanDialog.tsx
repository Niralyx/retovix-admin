import { useForm, useWatch } from 'react-hook-form';
import { Form, FormActions, FormField } from '@/components/form';
import { AsyncView } from '@/components/shared/states';
import { DatePicker, Dropdown, RadioGroup, Textarea } from '@/components/ui/fields';
import { Modal } from '@/components/ui/modal';
import { toast } from '@/components/ui/toast';
import { getErrorMessage } from '@/services/api-error';
import { addDays } from '@/utils/date';
import { useChangePlan, usePlans } from '../hooks/useShops';
import type { PlanRequest, Shop } from '../services/shops.service';
import { dayIn } from '../utils/shop-text';
import { reasonRule } from './StatusDialog';

const LONGEST_TRIAL = 365;
const USUAL_TRIAL = 15;

/** The end of a running trial, or a new one from today. */
function trialStart({ subscription, today, timezone }: Shop) {
  const day = subscription?.trialEndsAt && dayIn(subscription.trialEndsAt, timezone);
  return day && day >= today ? day : addDays(today, USUAL_TRIAL);
}

export function PlanDialog({ shop, onClose }: { shop: Shop; onClose: () => void }) {
  const plans = usePlans();
  const save = useChangePlan(shop.id);
  const { plan: now = 'free', billing: billed = 'yearly', status } = shop.subscription ?? {};
  /** The one that the owner asked for, if there is one. */
  const { plan, billing } = shop.planRequest ?? { plan: now, billing: billed };
  const form = useForm<PlanRequest>({ defaultValues: { plan, billing, status: status === 'active' && now !== 'free' ? 'active' : 'trialing', trialEndsOn: trialStart(shop), reason: '' } });
  const [chosen, how] = useWatch({ control: form.control, name: ['plan', 'status'] });
  const { today } = shop;
  return (
    <Modal open onClose={onClose} busy={save.isPending} title="Change Plan" fullScreenOnMobile>
      <AsyncView data={plans.data} isLoading={plans.isLoading} error={plans.error && getErrorMessage(plans.error)} onRetry={() => void plans.refetch()}>
        {(list) => (
          <Form
            form={form}
            onSubmit={async (values) => {
              const free = values.plan === 'free';
              await save.mutateAsync({ ...values, status: free ? 'active' : values.status, trialEndsOn: !free && values.status === 'trialing' ? values.trialEndsOn : null, reason: values.reason.trim() });
              toast.success(`The plan of ${shop.name} is saved.`);
              onClose();
            }}
          >
            <FormField control={form.control} name="plan" render={(field) => <Dropdown {...field} label="Plan" options={list.map(({ code, name }) => ({ value: code, label: name }))} onChange={(value) => { if (value) field.onChange(value); }} required />} />
            {chosen !== 'free' && (
              <>
                <FormField control={form.control} name="billing" render={(field) => <RadioGroup {...field} label="Billed" variant="segmented" options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />} />
                <FormField control={form.control} name="status" render={(field) => <RadioGroup {...field} label="Status" variant="segmented" options={[{ value: 'trialing', label: 'Trial' }, { value: 'active', label: 'Paid' }]} />} />
                {how === 'trialing' && (
                  <FormField
                    control={form.control} name="trialEndsOn" rules={{ validate: (day) => (day && day >= today && day <= addDays(today, LONGEST_TRIAL)) || 'Choose a day from today to one year ahead' }}
                    render={(field) => <DatePicker {...field} label="Last day of the trial" min={today} max={addDays(today, LONGEST_TRIAL)} required />}
                  />
                )}
              </>
            )}
            <FormField control={form.control} name="reason" rules={reasonRule} render={(field) => <Textarea {...field} label="Reason" placeholder="e.g. Paid by bank transfer" helperText="Only for our own record." maxLength={300} rows={2} required />} />
            <FormActions submitLabel="Save" onCancel={onClose} />
          </Form>
        )}
      </AsyncView>
    </Modal>
  );
}
