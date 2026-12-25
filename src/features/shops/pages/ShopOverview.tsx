import type { ReactNode } from 'react';
import { Slip, SlipPart, SlipRow } from '@/components/shared/receipt';
import { Badge } from '@/components/ui/badge';
import { appConfig } from '@/config/app.config';
import { formatIso, formatMoment } from '@/utils/date';
import { useOpenShop } from '../hooks/useOpenShop';
import type { Shop } from '../services/shops.service';
import { dayIn, moneyIn, trialText } from '../utils/shop-text';

function Facts({ title, facts }: { title: string; facts: [string, ReactNode][] }) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <dl className="mt-2 divide-y divide-dashed divide-line border-y border-dashed border-line text-sm">
        {facts.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2"><dt className="shrink-0 text-muted">{label}</dt><dd className="min-w-0 text-end font-medium break-words">{value || <span className="font-normal text-muted">Not given</span>}</dd></div>)}
      </dl>
    </section>
  );
}

const dayOf = (moment: string, { timezone }: Shop) => formatIso(dayIn(moment, timezone), appConfig.locale, { day: 'numeric', month: 'short', year: 'numeric' });

/** What the shop pays us, as a bill. */
function PlanSlip({ shop }: { shop: Shop }) {
  const { subscription: plan, stores } = shop;
  if (!plan) return <p className="text-sm text-muted">This shop has no plan yet.</p>;
  const open = stores.filter(({ active }) => active).length;
  return (
    <Slip>
      <p className="text-xs text-muted">Plan</p>
      <p className="text-2xl font-semibold tracking-tight">{plan.planName}</p>
      <SlipPart>
        {plan.plan !== 'free' && <SlipRow name="Status" value={trialText(plan)} />}
        {plan.status !== 'active' && plan.trialEndsAt && <SlipRow name="Last day of trial" value={dayOf(plan.trialEndsAt, shop)} />}
        {plan.plan !== 'free' && <SlipRow name="Billed" value={plan.billing === 'yearly' ? 'Yearly' : 'Monthly'} />}
        {shop.reachable && <SlipRow name="Open stores" value={open} />}
      </SlipPart>
      <SlipPart>
        <SlipRow strong name={plan.billing === 'yearly' ? 'Each year' : 'Each month'} value={moneyIn(plan.currency)(plan.perPeriodMinor / 100)} />
        {plan.perPeriodMinor > 0 && <p className="text-xs text-muted">For all stores, without tax</p>}
      </SlipPart>
    </Slip>
  );
}

export function ShopOverview() {
  const shop = useOpenShop();
  const { owner } = shop;
  return (
    <div className="flex flex-1 max-lg:flex-col">
      <div className="grid min-w-0 flex-1 content-start gap-x-12 gap-y-8 px-4 py-6 md:px-6 xl:grid-cols-2">
        <Facts title="Shop" facts={[['Business type', shop.businessType], ['Phone', shop.phone], ['Address', shop.address.map((line) => <span key={line} className="block">{line}</span>)], ['GSTIN', shop.gstin], ['Web name', shop.slug], ['Opened on', dayOf(shop.createdAt, shop)], ['Last sale', !shop.reachable ? 'Not reachable' : shop.lastSaleAt ? formatMoment(shop.lastSaleAt) : 'No sale yet']]} />
        <div className="flex flex-col gap-8">
          <Facts title="Owner" facts={[['Name', owner.name], ['Email', owner.email], ['Phone', owner.phone], ['People who can sign in', shop.people]]} />
          <section>
            <h2 className="font-semibold">Stores</h2>
            {shop.stores.length ? (
              <ul className="mt-2 divide-y divide-dashed divide-line border-y border-dashed border-line text-sm">
                {shop.stores.map(({ id, name, city, active }) => <li key={id} className="flex items-center gap-3 py-2"><span className="min-w-0 flex-1 font-medium break-words">{name}{city && <span className="block text-xs font-normal text-muted">{city}</span>}</span>{!active && <Badge>Closed</Badge>}</li>)}
              </ul>
            ) : <p className="mt-2 text-sm text-muted">{shop.reachable ? 'No stores yet.' : 'The database of this shop did not answer.'}</p>}
          </section>
        </div>
      </div>
      <aside aria-label="Plan of this shop" className="shrink-0 border-line bg-counter p-4 max-lg:border-t md:p-6 lg:w-80 lg:border-s xl:w-96"><div className="mx-auto max-w-sm"><PlanSlip shop={shop} /></div></aside>
    </div>
  );
}
