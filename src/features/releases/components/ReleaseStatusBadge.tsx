import { Badge } from '@/components/ui/badge';
import type { ReleaseStatus } from '../services/releases.service';
import { STATUS_LABELS } from '../utils/release-text';

const LOOK: Record<ReleaseStatus, 'neutral' | 'info' | 'warning' | 'success'> = { planned: 'neutral', in_progress: 'info', testing: 'info', on_hold: 'warning', released: 'success' };

export const ReleaseStatusBadge = ({ status }: { status: ReleaseStatus }) => <Badge variant={LOOK[status]}>{STATUS_LABELS[status]}</Badge>;
