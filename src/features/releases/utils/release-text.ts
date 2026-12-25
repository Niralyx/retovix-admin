import { appConfig } from '@/config/app.config';
import { formatIso } from '@/utils/date';
import type { EntryCategory, Release, ReleasePriority, ReleaseRequest, ReleaseStatus } from '../services/releases.service';

export const STATUS_LABELS: Record<ReleaseStatus, string> = { planned: 'Planned', in_progress: 'In Progress', testing: 'Testing', on_hold: 'On Hold', released: 'Released' };
export const PRIORITY_LABELS: Record<ReleasePriority, string> = { high: 'High', medium: 'Medium', low: 'Low' };
export const CATEGORY_LABELS: Record<EntryCategory, string> = { feature: 'New feature', improvement: 'Improvement', fix: 'Bug fix', design: 'UI/UX update', performance: 'Performance', security: 'Security', breaking: 'Breaking change' };

export const optionsOf = <T extends string>(labels: Record<T, string>) => (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }));

export const whenText = ({ releaseDate, expected }: Release) => (releaseDate ? formatIso(releaseDate, appConfig.locale, { day: 'numeric', month: 'short', year: 'numeric' }) : expected || 'No date yet');

export const NEW_RELEASE: ReleaseRequest = { number: '', name: '', description: '', status: 'planned', releaseDate: null, expected: '', priority: 'medium', visible: true, entries: [{ category: 'feature', text: '' }] };
