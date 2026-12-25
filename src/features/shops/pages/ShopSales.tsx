import { BarChart3 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AsyncView, EmptyState } from '@/components/shared/states';
import { DateRangePicker, Dropdown } from '@/components/ui/fields';
import { appConfig } from '@/config/app.config';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/services/api-error';
import { formatIso, isValidIso, startOfMonth } from '@/utils/date';
import { DayChart } from '../components/DayChart';
import { ReportAnswer, ReportTable } from '../components/ReportTable';
import { useOpenShop } from '../hooks/useOpenShop';
import { useShopSales } from '../hooks/useShops';
import { moneyIn, presetsOf } from '../utils/shop-text';

const METHODS = { cash: 'Cash', card: 'Card', upi: 'UPI' };
const dayOf = (date: string) => formatIso(date, appConfig.locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** Totals of one shop, the same as in its own sales report. */
export function ShopSales() {
  const { id, today, currency, stores } = useOpenShop();
  const [params, setParams] = useSearchParams();
  const [from, to] = [params.get('from'), params.get('to')];
  const days = isValidIso(from) && isValidIso(to) ? { from, to } : { from: startOfMonth(today), to: today };
  const store = params.get('store') ?? '';
  const sales = useShopSales(id, { ...days, branchId: store || undefined });
  const stale = sales.isPlaceholderData;
  const format = moneyIn(currency);
  const show = (range: typeof days, branch: string) => setParams({ ...range, ...(branch && { store: branch }) }, { replace: true });
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 md:px-6">
        <DateRangePicker label="Days" hideLabel className="w-full sm:w-72" max={today} presets={presetsOf(today)} value={{ start: days.from, end: days.to }} onChange={({ start, end }) => { if (start && end) show({ from: start, to: end }, store); }} />
        {stores.length > 1 && <Dropdown label="Store" hideLabel className="w-full sm:w-56" value={store} options={[{ value: '', label: 'All stores' }, ...stores.map(({ id: value, name }) => ({ value, label: name }))]} onChange={(value) => show(days, value ?? '')} />}
        <p className="text-sm text-muted">Opening this page is written into the activity.</p>
      </div>
      <AsyncView
        data={sales.data} isLoading={sales.isLoading} error={sales.error && getErrorMessage(sales.error)} onRetry={() => void sales.refetch()} isEmpty={(report) => report.days.length === 0}
        empty={<div className="p-4 md:p-6"><EmptyState icon={BarChart3} title="No sales on these days" description="Choose other days or another store." /></div>}
      >
        {({ totals, days: rows, payments }) => (
          <div aria-busy={stale} className={cn('flex flex-col gap-10 pt-6 pb-10', stale && 'opacity-60')}>
            <ReportAnswer
              value={format(totals.net)} text={`Sales after returns, ${totals.bills === 1 ? '1 bill' : `${totals.bills} bills`}`}
              facts={[...(totals.returns ? [{ label: 'Before returns', value: format(totals.sales) }, { label: 'Returned', value: format(totals.returns) }] : []), { label: 'Tax in it', value: format(totals.tax) }]}
            />
            <DayChart days={rows} from={days.from} to={days.to} currency={currency} />
            <ReportTable
              title="Payments" hint="Money the shop received, minus what it paid back for returns." rows={payments} keyOf={({ method }) => method}
              columns={[
                { title: 'Paid by', cell: ({ method }) => METHODS[method] },
                { title: 'Received', number: true, from: 'md', cell: ({ received }) => format(received) },
                { title: 'Paid back', number: true, from: 'md', cell: ({ refunded }) => format(refunded) },
                { title: 'Net', number: true, cell: ({ net }) => <span className="font-medium">{format(net)}</span> },
              ]}
            />
            <ReportTable
              title="Sales by day" hint="With tax, without cancelled bills." rows={rows} keyOf={({ date }) => date}
              columns={[
                { title: 'Date', cell: ({ date }) => dayOf(date) },
                { title: 'Bills', number: true, cell: ({ bills }) => bills },
                { title: 'Sales', number: true, from: 'md', cell: ({ sales: sold }) => format(sold) },
                { title: 'Returns', number: true, from: 'md', cell: ({ returns }) => format(returns) },
                { title: 'Tax', number: true, from: 'lg', cell: ({ tax }) => format(tax) },
                { title: 'Sales after returns', number: true, cell: ({ net }) => <span className="font-medium">{format(net)}</span> },
              ]}
              total={['Total', totals.bills, format(totals.sales), format(totals.returns), format(totals.tax), format(totals.net)]}
            />
          </div>
        )}
      </AsyncView>
    </>
  );
}
