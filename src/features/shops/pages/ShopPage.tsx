import { useState } from 'react';
import { generatePath, Outlet, useParams } from 'react-router-dom';
import { PageBar } from '@/components/layout/page';
import { SectionTabs } from '@/components/layout/tabs';
import { AsyncView } from '@/components/shared/states';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';
import { getErrorMessage } from '@/services/api-error';
import { formatMoment } from '@/utils/date';
import { PlanDialog } from '../components/PlanDialog';
import { StatusBadge } from '../components/ShopBadges';
import { StatusDialog } from '../components/StatusDialog';
import { wishText } from '../utils/shop-text';
import { useShop } from '../hooks/useShops';

const PARTS = [{ id: 'details', label: 'Details', path: ROUTES.shop }, { id: 'sales', label: 'Sales', path: ROUTES.shopSales }, { id: 'activity', label: 'Activity', path: ROUTES.shopActivity }];

/** The head of one shop; its parts have their own address. */
export function ShopPage() {
  const { shopId = '' } = useParams();
  const shop = useShop(shopId);
  const [dialog, setDialog] = useState<'plan' | 'status' | null>(null);
  const close = () => setDialog(null);
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`${shop.data?.name ?? 'Shop'} · ${appConfig.name}`}</title>
      <PageBar title={shop.data?.name ?? 'Shop'} backTo={{ to: ROUTES.shops, label: 'All shops' }} note={shop.data && <span className="flex flex-wrap items-center gap-2"><StatusBadge status={shop.data.status} />Number {shop.data.number}</span>}>
        {shop.data?.subscription && <Button variant="outline" onClick={() => setDialog('plan')}>Change Plan</Button>}
        {shop.data?.status === 'active' && <Button variant="outline" className="text-danger" onClick={() => setDialog('status')}>Suspend</Button>}
        {shop.data?.status === 'suspended' && <Button onClick={() => setDialog('status')}>Open Again</Button>}
      </PageBar>
      <AsyncView data={shop.data} isLoading={shop.isLoading} error={shop.error && getErrorMessage(shop.error)} onRetry={() => void shop.refetch()}>
        {(open) => (
          <>
            {open.suspension && <div className="px-4 pt-4 md:px-6"><Alert variant="warning" title={`Suspended by ${open.suspension.by}, ${formatMoment(open.suspension.at)}`}>{open.suspension.reason}</Alert></div>}
            {open.planRequest && (
              <div className="px-4 pt-4 md:px-6">
                <Alert variant="info" title={`Asks for ${wishText(open.planRequest)}`} action={<Button size="sm" variant="outline" onClick={() => setDialog('plan')}>Set the Plan</Button>}>
                  <p>{`Sent ${formatMoment(open.planRequest.at)}. ${open.planRequest.phone ? `Phone ${open.planRequest.phone}.` : 'No phone number given.'} Agree on the payment first.`}</p>
                  {open.planRequest.note && <p className="mt-1 break-words whitespace-pre-line">{open.planRequest.note}</p>}
                </Alert>
              </div>
            )}
            <SectionTabs label="Parts of this shop" items={PARTS.map(({ id, label, path }) => ({ id, label, to: generatePath(path, { shopId }), exact: true }))} className="shrink-0 border-b border-line px-4 pt-1 md:px-6" />
            <Outlet context={open} />
            {dialog === 'plan' && <PlanDialog shop={open} onClose={close} />}
            {dialog === 'status' && <StatusDialog shop={open} onClose={close} />}
          </>
        )}
      </AsyncView>
    </div>
  );
}
