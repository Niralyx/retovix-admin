import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { appConfig } from '@/config/app.config';
import { formatIso, formatMoment } from '@/utils/date';
import { useOpenShop } from '../hooks/useOpenShop';
import { dayIn, moneyIn, trialText } from '../utils/shop-text';

function Facts({ title, facts }: { title: string; facts: [string, ReactNode][] }) {
  return (
    <section>
      <h2 className="text-base font-medium">{title}</h2>
      <dl className="mt-3 flex flex-col gap-3 text-sm">
        {facts.map(([label, value]) => <div key={label} className="grid grid-cols-[8rem_1fr] gap-3"><dt className="text-muted">{label}</dt><dd className="min-w-0 break-words">{value || <span className="text-muted">Not given</span>}</dd></div>)}
      </dl>
    </section>
  );
}

export function ShopOverview() {
  const shop = useOpenShop();
  const { owner, subscription: plan, timezone } = shop;
  const day = (moment: string) => formatIso(dayIn(moment, timezone), appConfig.locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const price = plan?.perPeriodMinor ? `${moneyIn(plan.currency)(plan.perPeriodMinor / 100)} each ${plan.billing === 'yearly' ? 'year' : 'month'}, without tax` : '';
  return (
    <div className="grid gap-x-12 gap-y-8 px-4 pt-6 pb-32 md:px-6 lg:grid-cols-2">
      <Facts title="Shop" facts={[['Business type', shop.businessType], ['Phone', shop.phone], ['Address', shop.address.map((line) => <span key={line} className="block">{line}</span>)], ['GSTIN', shop.gstin], ['Web name', shop.slug], ['Opened on', day(shop.createdAt)], ['Last sale', !shop.reachable ? 'Not reachable' : shop.lastSaleAt ? formatMoment(shop.lastSaleAt) : 'No sale yet']]} />
      <div className="flex flex-col gap-8">
        <Facts title="Owner" facts={[['Name', owner.name], ['Email', owner.email], ['Phone', owner.phone], ['People who can sign in', shop.people]]} />
        {plan && <Facts title="Plan" facts={[['Plan', plan.planName], ...(plan.plan === 'free' ? [] : [['Status', trialText(plan)], ['Price', price]] satisfies [string, ReactNode][]), ...(plan.status !== 'active' && plan.trialEndsAt ? [['Last day of trial', day(plan.trialEndsAt)]] satisfies [string, ReactNode][] : [])]} />}
      </div>
      <section>
        <h2 className="text-base font-medium">Stores</h2>
        {shop.stores.length ? (
          <ul className="mt-3 rounded-md border border-line text-sm">
            {shop.stores.map(({ id, name, city, active }) => <li key={id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"><span className="min-w-0 flex-1 break-words">{name}{city && <span className="block text-xs text-muted">{city}</span>}</span>{!active && <Badge>Closed</Badge>}</li>)}
          </ul>
        ) : <p className="mt-3 text-sm text-muted">{shop.reachable ? 'No stores yet.' : 'The database of this shop did not answer.'}</p>}
      </section>
    </div>
  );
}
