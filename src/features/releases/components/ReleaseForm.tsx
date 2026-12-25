import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { Form, FormBody, FormField, FormFooter, FormGrid, FormSection, RepeatableFields } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Checkbox, DatePicker, Dropdown, Input, Textarea } from '@/components/ui/fields';
import { todayIso } from '@/utils/date';
import type { ReleaseRequest } from '../services/releases.service';
import { CATEGORY_LABELS, optionsOf, PRIORITY_LABELS, STATUS_LABELS } from '../utils/release-text';
import { ReleasePreview } from './ReleasePreview';

const KINDS = optionsOf(CATEGORY_LABELS);
const PRIORITIES = optionsOf(PRIORITY_LABELS);
// Only Publish makes a version released.
const OPEN_STATUSES = optionsOf(STATUS_LABELS).filter(({ value }) => value !== 'released');
const filled = (message: string) => ({ validate: (value: string) => Boolean(value.trim()) || message });

interface ReleaseFormProps {
  initial: ReleaseRequest;
  onSave: (request: ReleaseRequest) => Promise<void>;
  onCancel: () => void;
  /** Beside Save and Cancel, while nothing is unsaved. */
  actions?: ReactNode;
}

export function ReleaseForm({ initial, onSave, onCancel, actions }: ReleaseFormProps) {
  const form = useForm<ReleaseRequest>({ defaultValues: initial });
  const { control, formState: { isSubmitting, isDirty } } = form;
  const released = initial.status === 'released';
  return (
    <Form form={form} onSubmit={onSave} className="flex-1 gap-0">
      <FormBody preview={<ReleasePreview control={control} />}>
        <FormSection title="Version">
          <div className="grid items-start gap-x-5 gap-y-4 sm:grid-cols-[10rem_1fr]">
            <FormField control={control} name="number" rules={{ validate: (number) => /^\d{1,3}\.\d{1,3}(\.\d{1,3})?$/.test(number.trim()) || 'Use a number such as 2.0 or 2.0.1' }} render={(field) => <Input {...field} label="Number" placeholder="2.0" maxLength={11} required />} />
            <FormField control={control} name="name" rules={filled('Enter a name')} render={(field) => <Input {...field} label="Name" placeholder="e.g. Offline billing" maxLength={100} required />} />
          </div>
          <FormField control={control} name="description" rules={filled('Enter a description')} render={(field) => <Textarea {...field} label="Description" placeholder="What shops get with this version" helperText="One or two sentences that shops read first." maxLength={1000} rows={3} required />} />
        </FormSection>
        <FormSection title="Plan">
          <FormGrid>
            {released ? (
              <FormField control={control} name="releaseDate" rules={{ required: 'Choose a date' }} render={(field) => <DatePicker {...field} label="Release date" max={todayIso()} required />} />
            ) : (
              <>
                <FormField control={control} name="status" render={(field) => <Dropdown {...field} label="Status" options={OPEN_STATUSES} onChange={(value) => { if (value) field.onChange(value); }} required />} />
                <FormField control={control} name="expected" render={(field) => <Input {...field} label="Expected period" placeholder="Early 2027" helperText="Shops read it as a promise. Leave it empty if you are not sure." maxLength={60} />} />
              </>
            )}
            <FormField control={control} name="priority" render={(field) => <Dropdown {...field} label="Priority" helperText="Only for our team." options={PRIORITIES} onChange={(value) => { if (value) field.onChange(value); }} required />} />
          </FormGrid>
          <FormField control={control} name="visible" render={(field) => <Checkbox {...field} label="Shops can see this version" />} />
        </FormSection>
        <FormSection>
          <RepeatableFields
            control={control} name="entries" label={released ? 'Changes' : 'Planned changes'} itemLabel="Change" newItem={{ category: 'feature', text: '' }} max={100} reorder
            render={(index) => (
              <div className="grid items-start gap-3 sm:grid-cols-[11rem_1fr]">
                <FormField control={control} name={`entries.${index}.category`} render={(field) => <Dropdown {...field} label="Kind" options={KINDS} onChange={(value) => { if (value) field.onChange(value); }} required />} />
                <FormField control={control} name={`entries.${index}.text`} rules={filled('Write what changes')} render={(field) => <Input {...field} label="What changes" placeholder="e.g. Print the bill in Tamil" maxLength={300} required />} />
              </div>
            )}
          />
        </FormSection>
      </FormBody>
      <FormFooter>
        <Button type="submit" isLoading={isSubmitting}>Save</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        {!isDirty && actions}
      </FormFooter>
    </Form>
  );
}
