import { useWatch, type Control } from 'react-hook-form';
import { Preview } from '@/components/form';
import { appConfig } from '@/config/app.config';
import { formatIso } from '@/utils/date';
import type { ReleaseRequest } from '../services/releases.service';
import { CATEGORY_LABELS, optionsOf } from '../utils/release-text';
import { ReleaseStatusBadge } from './ReleaseStatusBadge';

/** What shops read about this version. On its own, so that typing does not draw the whole form again. */
export function ReleasePreview({ control }: { control: Control<ReleaseRequest> }) {
  const { number = '', name = '', description = '', status = 'planned', releaseDate, expected = '', visible, entries = [] } = useWatch({ control });
  const released = status === 'released';
  if (!visible) return <Preview title="What shops read"><p className="text-sm">Nothing. This version is hidden from the shops.</p></Preview>;
  return (
    <Preview title={released ? 'What shops read in their version history' : 'What shops read under upcoming versions'}>
      <div className="rounded-md border border-line bg-surface p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p className="me-auto min-w-0 text-base font-semibold break-words">{`${number || '2.0'} ${name || 'Name of the version'}`}</p>
          <ReleaseStatusBadge status={status} />
        </div>
        <p className="mt-1 text-xs text-muted">{released ? releaseDate && formatIso(releaseDate, appConfig.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : expected ? `Expected: ${expected}` : 'No date yet'}</p>
        {description && <p className="mt-2 break-words">{description}</p>}
        {optionsOf(CATEGORY_LABELS).map(({ value, label }) => {
          const texts = entries.flatMap((entry) => (entry?.category === value && entry.text?.trim() ? [entry.text] : []));
          return texts.length > 0 && (
            <div key={value} className="mt-4">
              <p className="font-semibold">{label}</p>
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 marker:text-muted">{texts.map((text) => <li key={text} className="break-words">{text}</li>)}</ul>
            </div>
          );
        })}
      </div>
    </Preview>
  );
}
