import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { generatePath, Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { AsyncView } from '@/components/shared/states';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/services/api-error';
import { formatMoment } from '@/utils/date';
import { PlanDialog } from '../components/PlanDialog';
import { StatusBadge } from '../components/ShopBadges';
import { StatusDialog } from '../components/StatusDialog';
import { useShop } from '../hooks/useShops';

const PARTS = [{ label: 'Details', path: ROUTES.shop }, { label: 'Sales', path: ROUTES.shopSales }, { label: 'Activity', path: ROUTES.shopActivity }];
const focus = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

/** The head of one shop; its parts have their own address. */
export function ShopPage() {
  const { shopId = '' } = useParams();
  const shop = useShop(shopId);
  const [dialog, setDialog] = useState<'plan' | 'status' | null>(null);
  const close = () => setDialog(null);
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`${shop.data?.name ?? 'Shop'} · ${appConfig.name}`}</title>
      <div className="px-4 pt-3 md:px-6"><Link to={ROUTES.shops} className={cn('inline-flex items-center gap-1.5 rounded-md text-sm text-muted hover:text-foreground', focus)}><ArrowLeft aria-hidden className="size-4" />All shops</Link></div>
      <AsyncView data={shop.data} isLoading={shop.isLoading} error={shop.error && getErrorMessage(shop.error)} onRetry={() => void shop.refetch()}>
        {(open) => (
          <>
            <header className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-6">
              <div className="me-auto min-w-0"><h1 className="flex flex-wrap items-center gap-2 text-lg font-medium"><span className="min-w-0 break-words">{open.name}</span><StatusBadge status={open.status} /></h1><p className="mt-0.5 text-sm text-muted">Number {open.number}</p></div>
              {open.subscription && <Button variant="outline" onClick={() => setDialog('plan')}>Change Plan</Button>}
              {open.status === 'active' && <Button variant="outline" className="text-danger" onClick={() => setDialog('status')}>Suspend</Button>}
              {open.status === 'suspended' && <Button onClick={() => setDialog('status')}>Open Again</Button>}
            </header>
            {open.suspension && <div className="px-4 pb-3 md:px-6"><Alert variant="warning" title={`Suspended by ${open.suspension.by}, ${formatMoment(open.suspension.at)}`}>{open.suspension.reason}</Alert></div>}
            <nav aria-label="Parts of this shop" className="flex gap-1 border-b border-line px-4 md:px-6">
              {PARTS.map(({ label, path }) => (
                <NavLink key={path} end to={generatePath(path, { shopId })} className={({ isActive }) => cn('-mb-px border-b-2 px-3 py-2.5 text-sm', focus, isActive ? 'border-primary font-medium text-primary' : 'border-transparent text-muted hover:text-foreground')}>{label}</NavLink>
              ))}
            </nav>
            <Outlet context={open} />
            {dialog === 'plan' && <PlanDialog shop={open} onClose={close} />}
            {dialog === 'status' && <StatusDialog shop={open} onClose={close} />}
          </>
        )}
      </AsyncView>
    </div>
  );
}
