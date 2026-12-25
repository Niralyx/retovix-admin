import { ClipboardList } from 'lucide-react';
import { generatePath, Link, useSearchParams } from 'react-router-dom';
import { PageNav } from '@/components/shared/pagination';
import { AsyncView, EmptyState } from '@/components/shared/states';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/services/api-error';
import { formatMoment } from '@/utils/date';
import { useActivity } from '../hooks/useActivity';
import type { Activity, ActivityAction } from '../services/activity.service';

const ACTIONS: Record<ActivityAction, string> = {
  signed_in: 'Signed in',
  admin_saved: 'Saved a team account',
  admin_removed: 'Removed a team account',
  shop_suspended: 'Suspended the shop',
  shop_reopened: 'Opened the shop again',
  plan_changed: 'Changed the plan',
  sales_viewed: 'Looked at the sales',
  release_saved: 'Saved a version',
  release_published: 'Published a version',
  release_deleted: 'Deleted a planned version',
};
const cell = 'px-3 py-3 text-start align-top first:ps-4 last:pe-4 first:md:ps-6 last:md:pe-6';

/** What our team did, newest first. With a shop: only about that one. */
export function ActivityTable({ shopId }: { shopId?: string }) {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1);
  const activity = useActivity({ shopId, page });
  const stale = activity.isPlaceholderData;
  return (
    <AsyncView
      data={activity.data} isLoading={activity.isLoading} error={activity.error && getErrorMessage(activity.error)} onRetry={() => void activity.refetch()} isEmpty={({ items }) => items.length === 0}
      empty={<div className="p-4 md:p-6"><EmptyState icon={ClipboardList} title="Nothing here yet" description="Suspending a shop, changing its plan, looking at its sales and publishing versions are written down here." /></div>}
    >
      {({ items, total, pageSize }) => (
        <>
          <table aria-label="Activity" aria-busy={stale} className={cn('w-full text-sm', stale && 'opacity-60')}>
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th scope="col" className={cn(cell, 'hidden md:table-cell')}>Time</th><th scope="col" className={cn(cell, 'hidden md:table-cell')}>Who</th><th scope="col" className={cn(cell, 'max-md:ps-4')}>What</th>
                {!shopId && <th scope="col" className={cn(cell, 'hidden sm:table-cell')}>Shop</th>}
                <th scope="col" className={cn(cell, 'hidden lg:table-cell')}>IP address</th>
              </tr>
            </thead>
            <tbody>
              {items.map((one) => (
                <tr key={one.id} className="border-b border-line">
                  <td className={cn(cell, 'hidden whitespace-nowrap tabular-nums md:table-cell')}>{formatMoment(one.at)}</td><td className={cn(cell, 'hidden md:table-cell')}>{one.admin}</td>
                  <td className={cn(cell, 'break-words max-md:ps-4')}>
                    <p className="font-medium">{ACTIONS[one.action]}</p>
                    {one.details && <p className="mt-0.5 text-muted">{one.details}</p>}
                    {one.reason && <p className="mt-0.5 text-muted">Reason: {one.reason}</p>}
                    <p className="mt-0.5 text-xs text-muted md:hidden">{one.admin}, {formatMoment(one.at)}</p>
                    {!shopId && <p className="mt-0.5 sm:hidden"><ShopLink {...one} /></p>}
                  </td>
                  {!shopId && <td className={cn(cell, 'hidden break-words sm:table-cell')}><ShopLink {...one} /></td>}
                  <td className={cn(cell, 'hidden text-muted tabular-nums lg:table-cell')}>{one.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <PageNav page={page} pageSize={pageSize} total={total} count={items.length} onPage={(next) => setParams(next > 1 ? { page: String(next) } : {})} />
        </>
      )}
    </AsyncView>
  );
}

const ShopLink = ({ shopId, shop }: Activity) => shopId && <Link to={generatePath(ROUTES.shop, { shopId })} className="rounded-md text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">{shop}</Link>;
