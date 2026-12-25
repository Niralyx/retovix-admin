import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toast } from '@/components/ui/toast';
import { session } from '@/services/session';
import { openPage } from '@/test/open-page';
import { fakeServer } from '@/test/server';
import type { Release } from './services/releases.service';

const V1: Release = {
  id: 'r1', number: '1.0', name: 'First Release', description: 'All you need to bill.', status: 'released', releaseDate: '2026-12-20', expected: '', priority: 'high', visible: true,
  entries: [{ category: 'feature', text: 'Hold a bill' }], createdAt: '2026-12-01T06:00:00.000Z', updatedAt: '2026-12-20T06:00:00.000Z',
};
const V2: Release = { ...V1, id: 'r2', number: '2.0', name: 'Faster Counters', status: 'planned', releaseDate: null, expected: 'Early 2027', visible: false };

function server(refuse?: { field: string; message: string }) {
  return fakeServer(({ method, path, body }) => {
    if (path === '/admin/auth/refresh') return [200, { accessToken: 'at' }];
    if (path === '/admin/auth/me') return [200, { id: 'a1', name: 'Nila R', email: 'boss@retovix.example' }];
    if (path === '/admin/releases' && method === 'GET') return [200, [V2, V1]];
    if (refuse && method !== 'GET') return [409, 'Refused', 'CONFLICT', [refuse]];
    if (path === '/admin/releases') return [201, { ...V2, ...(body as object), id: 'r3' }];
    return [200, path.includes('r1') ? V1 : path.includes('r3') ? { ...V2, id: 'r3', number: '3.0' } : V2];
  });
}
const changes = (calls: ReturnType<typeof server>) => calls.filter(({ method, path }) => method !== 'GET' && !path.includes('/auth/'));

beforeEach(() => toast.dismiss());
afterEach(() => { session.setToken(null); vi.unstubAllGlobals(); });

it('lists released and planned versions', async () => {
  server();
  openPage('/releases');
  const table = await screen.findByRole('table', { name: 'Releases' });
  expect(within(table).getByRole('link', { name: '2.0 Faster Counters' })).toHaveAttribute('href', '/releases/r2');
  expect(within(table).getByText('Hidden')).toBeInTheDocument();
  expect(within(table).getAllByText('20 Dec 2026')).toHaveLength(2);
});

it('checks a new version and saves it with its changes', async () => {
  const calls = server();
  const router = openPage('/releases/new');
  await userEvent.click(await screen.findByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Use a number such as 2.0 or 2.0.1')).toBeInTheDocument();
  expect(screen.getByText('Write what changes')).toBeInTheDocument();
  expect(changes(calls)).toHaveLength(0);

  await userEvent.type(screen.getByLabelText(/^Number/), '3.0');
  await userEvent.type(screen.getByLabelText(/^Name/), 'Advanced Inventory');
  await userEvent.type(screen.getByLabelText(/^Description/), 'Know every batch.');
  await userEvent.type(screen.getByLabelText(/^What changes/), 'Batches with expiry dates');
  await userEvent.click(screen.getByRole('combobox', { name: /^Kind/ }));
  await userEvent.click(await screen.findByRole('option', { name: 'Breaking change' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/releases/r3'));
  expect(changes(calls)[0]).toMatchObject({ method: 'POST', path: '/admin/releases', body: { number: '3.0', status: 'planned', releaseDate: null, visible: true, entries: [{ category: 'breaking', text: 'Batches with expiry dates' }] } });
});

it('shows a refused number at its field', async () => {
  server({ field: 'number', message: 'Version 2.0 exists already' });
  openPage('/releases/r2');
  await userEvent.type(await screen.findByLabelText(/^Name/), ' again');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Version 2.0 exists already')).toBeInTheDocument();
});

it('publishes with a date, but not while something is unsaved', async () => {
  const calls = server();
  const router = openPage('/releases/r2');
  await userEvent.click(await screen.findByRole('button', { name: 'Publish' }));
  const dialog = await screen.findByRole('dialog', { name: 'Publish version 2.0' });
  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  await userEvent.type(screen.getByLabelText(/^Name/), 'x');
  expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull();
  await userEvent.type(screen.getByLabelText(/^Name/), '{Backspace}');
  await userEvent.click(await screen.findByRole('button', { name: 'Publish' }));
  await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Publish' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/releases'));
  expect(changes(calls)).toEqual([expect.objectContaining({ method: 'POST', path: '/admin/releases/r2/publish', body: { releaseDate: expect.stringMatching(/^\d{4}-\d\d-\d\d$/) } })]);
});

it('deletes a planned version after asking, and never a released one', async () => {
  const calls = server();
  const router = openPage('/releases/r2');
  await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/releases'));
  expect(changes(calls)).toEqual([expect.objectContaining({ method: 'DELETE', path: '/admin/releases/r2' })]);
  await router.navigate('/releases/r1');
  expect(await screen.findByLabelText(/^Release date/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull();
});
