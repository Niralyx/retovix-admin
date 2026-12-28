import { Badge } from '@/components/ui/badge';
import type { ShopRow, ShopStatus } from '../services/shops.service';
import { STATUS_LABELS, trialText } from '../utils/shop-text';

const LOOK: Record<ShopStatus, 'success' | 'danger' | 'warning' | 'neutral'> = { active: 'success', suspended: 'danger', provisioning: 'warning', provisioning_failed: 'danger', archived: 'neutral' };

export const StatusBadge = ({ status }: { status: ShopStatus }) => <Badge variant={LOOK[status]}>{STATUS_LABELS[status]}</Badge>;

/** Name of the plan, with the trial below it. */
export function PlanCell({ subscription, planRequest }: Pick<ShopRow, 'subscription' | 'planRequest'>) {
  if (!subscription) return <span className="text-muted">No plan</span>;
  return (
    <>
      <span>{subscription.planName}</span>
      <span className="block text-xs text-muted">{trialText(subscription)}</span>
      {planRequest && <Badge variant="warning">Asks for {planRequest.planName}</Badge>}
    </>
  );
}
