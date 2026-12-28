import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toast } from '@/components/ui/toast';
import { session } from '@/services/session';
import { openPage } from '@/test/open-page';
import { fakeServer } from '@/test/server';
import type { Shop } from './services/shops.service';

const SHOP: Shop = {
  id: 's1', number: '60112345678', name: 'Siva Mart', businessType: 'Grocery & Departmental Store', status: 'active', createdAt: '2026-12-01T06:00:00.000Z',
  owner: { name: 'Asha K', email: 'asha@example.com', phone: '+919876543210' },
  subscription: { plan: 'professional', planName: 'Professional', billing: 'yearly', status: 'trialing', trialEndsAt: '2026-12-31T18:29:59.000Z', trialDaysLeft: 7, currency: 'INR', perPeriodMinor: 1_558_800 },
  lastSaleAt: '2026-12-25T05:00:00.000Z', reachable: true, slug: 'siva-mart', phone: '', address: ['1 Main Road', 'Erode 638001'], gstin: '', currency: 'INR', timezone: 'Asia/Kolkata', today: '2026-12-25',
  stores: [{ id: 'b1', name: 'Head Office', city: 'Erode', active: true }, { id: 'b2', name: 'Market', city: '', active: false }], people: 3, suspension: null, planRequest: null,
};
const SUM = { bills: 2, sales: 200, returns: 20, net: 180, tax: 9 };

function server(first: Partial<Shop> = {}) {
  let shop: Shop = { ...SHOP, ...first };
  return fakeServer(({ method, path, query, body }) => {
    if (path === '/admin/auth/refresh') return [200, { accessToken: 'at' }];
    if (path === '/admin/auth/me') return [200, { id: 'a1', name: 'Nila R', email: 'boss@retovix.example' }];
    if (path === '/organization/plans') return [200, [{ code: 'free', name: 'Free' }, { code: 'professional', name: 'Professional' }]];
    if (path === '/admin/tenants') return [200, query.get('search') === 'nobody' ? { items: [], total: 0, page: 1, pageSize: 25 } : { items: [shop, { ...SHOP, id: 's2', name: 'Broken Shop', status: 'suspended', reachable: false, lastSaleAt: null }], total: 27, page: Number(query.get('page') ?? 1), pageSize: 25 }];
    if (path.endsWith('/sales')) return [200, { totals: SUM, days: [{ ...SUM, date: '2026-12-24' }], payments: [{ method: 'upi', received: 200, refunded: 20, net: 180 }] }];
    if (path === '/admin/audit-logs') return [200, { items: [{ id: 'l1', at: SHOP.createdAt, admin: 'Nila R', action: 'shop_suspended', shopId: 's1', shop: 'Siva Mart', details: '', reason: 'Not paid', ip: '::1' }], total: 1, page: 1, pageSize: 25 }];
    if (method === 'POST') shop = path.endsWith('/suspend') ? { ...shop, status: 'suspended', suspension: { at: SHOP.createdAt, by: 'Nila R', reason: (body as { reason: string }).reason } } : { ...shop, status: 'active', suspension: null };
    return [200, shop];
  });
}
beforeEach(() => toast.dismiss());
afterEach(() => { session.setToken(null); vi.unstubAllGlobals(); });

it('lists the shops, searches and turns the page', async () => {
  const calls = server();
  const router = openPage('/');
  const table = await screen.findByRole('table', { name: 'Shops' });
  expect(within(table).getByRole('link', { name: 'Siva Mart' })).toHaveAttribute('href', '/shops/s1');
  expect(within(table).getAllByText('Trial, 7 days left')).toHaveLength(2);
  expect(within(table).getAllByText(/Not reachable/).length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
  await waitFor(() => expect(router.state.location.search).toBe('?page=2'));
  await userEvent.type(screen.getByRole('searchbox', { name: 'Search shops' }), 'nobody');
  expect(await screen.findByText('No results')).toBeInTheDocument();
  expect(router.state.location.search).toBe('?search=nobody');
  expect(calls.at(-1)?.query.get('page')).toBe('1');
});

it('suspends a shop with a reason and opens it again', async () => {
  const calls = server();
  openPage('/shops/s1');
  expect(await screen.findByText('1 Main Road')).toBeInTheDocument();
  expect(screen.getByText('31 Dec 2026')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Suspend' }));
  const dialog = await screen.findByRole('dialog', { name: 'Suspend Siva Mart' });
  await userEvent.click(within(dialog).getByRole('button', { name: 'Suspend Shop' }));
  expect(await within(dialog).findByText('Write down the reason')).toBeInTheDocument();
  await userEvent.type(within(dialog).getByLabelText(/^Reason/), ' Not paid ');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Suspend Shop' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(calls.find(({ method, path }) => method === 'POST' && path === '/admin/tenants/s1/suspend')?.body).toEqual({ reason: 'Not paid' });
  expect(screen.getByText('Not paid')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Suspend' })).toBeNull();

  await userEvent.click(screen.getByRole('button', { name: 'Open Again' }));
  const again = await screen.findByRole('dialog', { name: 'Open Siva Mart again' });
  await userEvent.type(within(again).getByLabelText(/^Reason/), 'Paid');
  await userEvent.click(within(again).getByRole('button', { name: 'Open Again' }));
  expect(await screen.findByRole('button', { name: 'Suspend' })).toBeInTheDocument();
});

it('extends the trial, and leaves the date out for a paid plan', async () => {
  const calls = server();
  openPage('/shops/s1');
  const save = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Change Plan' }));
    return screen.findByRole('dialog', { name: 'Change Plan' });
  };
  const sent = () => calls.filter(({ method }) => method === 'PUT').at(-1)?.body;
  let dialog = await save();
  const day = await within(dialog).findByLabelText(/^Last day of the trial/);
  expect(day).toHaveValue('31/12/2026');
  await userEvent.clear(day);
  await userEvent.type(day, '20/01/2027');
  await userEvent.type(within(dialog).getByLabelText(/^Reason/), 'Asked by phone');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(sent()).toEqual({ plan: 'professional', billing: 'yearly', status: 'trialing', trialEndsOn: '2027-01-20', reason: 'Asked by phone' });

  dialog = await save();
  await userEvent.click(await within(dialog).findByRole('radio', { name: 'Paid' }));
  expect(within(dialog).queryByLabelText(/^Last day of the trial/)).toBeNull();
  await userEvent.type(within(dialog).getByLabelText(/^Reason/), 'Paid by transfer');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(sent()).toMatchObject({ status: 'active', trialEndsOn: null });
});

it('asks for the sales only when that part is opened, and shows the activity', async () => {
  const calls = server();
  openPage('/shops/s1');
  await screen.findByText('1 Main Road');
  const asked = () => calls.filter(({ path }) => path.endsWith('/sales'));
  expect(asked()).toHaveLength(0);
  await userEvent.click(screen.getByRole('link', { name: 'Sales' }));
  expect(await screen.findByRole('table', { name: 'Sales by day' })).toHaveTextContent('₹180.00');
  expect(Object.fromEntries(asked()[0]?.query ?? [])).toEqual({ from: '2026-12-01', to: '2026-12-25' });
  await userEvent.click(within(screen.getByRole('navigation', { name: 'Parts of this shop' })).getByRole('link', { name: 'Activity' }));
  expect(await screen.findByText('Reason: Not paid')).toBeInTheDocument();
  expect(calls.at(-1)?.query.get('shopId')).toBe('s1');
});

it('shows who asks for a plan, and starts with that plan', async () => {
  const calls = server({ planRequest: { plan: 'free', planName: 'Free', billing: 'monthly', at: SHOP.createdAt, phone: '+919840112233', note: 'Call after 4' } });
  const router = openPage('/shops?status=asked');
  const table = await screen.findByRole('table', { name: 'Shops' });
  expect(within(table).getAllByText('Asks for Free').length).toBeGreaterThan(0);
  const { query } = calls.find(({ path }) => path === '/admin/tenants') ?? {};
  expect([query?.get('asked'), query?.get('status')]).toEqual(['true', null]);
  await router.navigate('/shops/s1');
  expect(await screen.findByText('Call after 4')).toBeInTheDocument();
  expect(screen.getByText(/Phone \+919840112233/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Set the Plan' }));
  const dialog = await screen.findByRole('dialog', { name: 'Change Plan' });
  await userEvent.type(await within(dialog).findByLabelText(/^Reason/), 'Asked for it');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'PUT')?.body).toMatchObject({ plan: 'free', status: 'active' }));
});
