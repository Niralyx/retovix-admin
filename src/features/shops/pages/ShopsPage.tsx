import { Store } from 'lucide-react';
import { generatePath, Link, useSearchParams } from 'react-router-dom';
import { PageBar, rowLink } from '@/components/layout/page';
import { PageNav } from '@/components/shared/pagination';
import { AsyncView, EmptyState, NoResults } from '@/components/shared/states';
import { Dropdown, SearchInput } from '@/components/ui/fields';
import { appConfig } from '@/config/app.config';
import { ROUTES } from '@/config/routes';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/services/api-error';
import { formatMoment } from '@/utils/date';
import { PlanCell, StatusBadge } from '../components/ShopBadges';
import { useShops } from '../hooks/useShops';
import type { ShopRow } from '../services/shops.service';
import { STATUS_LABELS } from '../utils/shop-text';

const cell = 'px-3 py-3 text-start align-top first:ps-4 last:pe-4 first:md:ps-6 last:md:pe-6';
/** In the address, beside the states of a shop. */
const ASKED = 'asked';
const lastSale = ({ reachable, lastSaleAt }: ShopRow) => (!reachable ? 'Not reachable' : lastSaleAt ? formatMoment(lastSaleAt) : 'No sale yet');

/** Every shop, newest first. */
export function ShopsPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const status = params.get('status') ?? '';
  const page = Math.max(1, Math.trunc(Number(params.get('page'))) || 1);
  const shops = useShops(status === ASKED ? { search, status: '', asked: true, page } : { search, status, page });
  const stale = shops.isPlaceholderData;
  const show = (text: string, state: string, next = 1) => setParams({ ...(text && { search: text }), ...(state && { status: state }), ...(next > 1 && { page: String(next) }) }, { replace: true });
  return (
    <div className="flex min-h-full flex-col bg-surface">
      <title>{`Shops · ${appConfig.name}`}</title>
      <PageBar title="Shops">
        <SearchInput label="Search shops" hideLabel placeholder="Shop, number or owner" maxLength={100} className="min-w-0 flex-1 sm:w-72" defaultValue={search} onSearch={(text) => { if (text.trim() !== search) show(text.trim(), status); }} />
        <Dropdown label="Status" hideLabel className="w-32 shrink-0 sm:w-44" value={status} options={[{ value: '', label: 'Every status' }, { value: ASKED, label: 'Asks for a plan' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))]} onChange={(value) => show(search, value ?? '')} />
      </PageBar>
      <AsyncView
        data={shops.data} isLoading={shops.isLoading} error={shops.error && getErrorMessage(shops.error)} onRetry={() => void shops.refetch()} isEmpty={({ items }) => items.length === 0}
        empty={<div className="p-4 md:p-6">{status === ASKED && !search ? <EmptyState icon={Store} title="No shop waits for an answer" description="When an owner asks for a plan, the shop shows here until you set it." /> : search || status ? <NoResults /> : <EmptyState icon={Store} title="No shops yet" description="A shop appears here as soon as someone signs up and opens it." />}</div>}
      >
        {({ items, total, pageSize }) => (
          <>
            <table aria-label="Shops" aria-busy={stale} className={cn('w-full text-sm', stale && 'opacity-60')}>
              <thead className="border-b border-line text-xs text-muted">
                <tr>
                  <th scope="col" className={cell}>Shop</th><th scope="col" className={cn(cell, 'hidden md:table-cell')}>Owner</th><th scope="col" className={cn(cell, 'hidden sm:table-cell')}>Plan</th>
                  <th scope="col" className={cell}>Status</th><th scope="col" className={cn(cell, 'hidden lg:table-cell')}>Last sale</th>
                </tr>
              </thead>
              <tbody>
                {items.map((shop) => (
                  <tr key={shop.id} className="relative border-b border-line hover:bg-page">
                    <td className={cn(cell, 'break-words')}>
                      <Link to={generatePath(ROUTES.shop, { shopId: shop.id })} className={rowLink}>{shop.name}</Link>
                      <p className="mt-0.5 text-xs text-muted">{shop.businessType}</p>
                      <p className="mt-0.5 text-xs break-all text-muted md:hidden">{shop.owner.email}</p>
                      {shop.planRequest && <p className="mt-0.5 text-xs font-medium text-warning sm:hidden">Asks for {shop.planRequest.planName}</p>}
                      <p className="mt-0.5 text-xs text-muted lg:hidden">Last sale: {lastSale(shop)}</p>
                    </td>
                    <td className={cn(cell, 'hidden break-words md:table-cell')}>{shop.owner.name}<span className="block text-xs text-muted">{shop.owner.email}</span></td>
                    <td className={cn(cell, 'hidden sm:table-cell')}><PlanCell subscription={shop.subscription} planRequest={shop.planRequest} /></td><td className={cell}><StatusBadge status={shop.status} /></td>
                    <td className={cn(cell, 'hidden lg:table-cell', !shop.lastSaleAt && 'text-muted')}>{lastSale(shop)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <PageNav page={page} pageSize={pageSize} total={total} count={items.length} onPage={(next) => show(search, status, next)} />
          </>
        )}
      </AsyncView>
    </div>
  );
}
