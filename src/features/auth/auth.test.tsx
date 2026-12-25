import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { session } from '@/services/session';
import { openPage } from '@/test/open-page';
import { fakeServer, type Call } from '@/test/server';

const ME = { id: 'a1', name: 'Nila R', email: 'boss@retovix.example' };
afterEach(() => { session.setToken(null); vi.unstubAllGlobals(); });

function server({ setup = false, expired = false } = {}) {
  let codes = 0;
  return fakeServer(({ path, body }: Call) => {
    if (path === '/admin/auth/refresh') return [401, 'Sign in', 'UNAUTHENTICATED'];
    if (path === '/admin/auth/login') return (body as { password: string }).password === 'right' ? [200, { loginToken: 'lt', setup: setup ? { secret: 'ABCDEFGH2345', uri: 'otpauth://totp/x' } : null }] : [401, 'Wrong email or password.', 'WRONG_LOGIN'];
    if (path === '/admin/auth/verify-2fa') {
      if (expired) return [400, 'Start again.', 'SIGN_IN_EXPIRED'];
      codes += 1;
      return codes === 1 ? [400, 'Wrong code', 'CODE_INVALID', [{ field: 'code', message: 'This code is not right.' }]] : [200, { accessToken: 'at' }];
    }
    if (path === '/admin/auth/me') return [200, ME];
    if (path === '/admin/audit-logs') return [200, { items: [], total: 0, page: 1, pageSize: 25 }];
    return [200];
  });
}
async function password(text: string) {
  await userEvent.type(await screen.findByLabelText(/^Email/), ME.email);
  await userEvent.type(screen.getByLabelText(/^Password/), text);
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
}

it('asks for the password and then for the code, and opens the page that was asked for', async () => {
  const calls = server();
  const router = openPage('/activity');
  await password('wrong');
  expect(await screen.findByText('Wrong email or password.')).toBeInTheDocument();
  await userEvent.clear(screen.getByLabelText(/^Password/));
  await userEvent.type(screen.getByLabelText(/^Password/), 'right');
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));

  const code = await screen.findByLabelText(/^Code/);
  expect(screen.queryByTitle(/QR code/)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Enter the 6-digit code')).toBeInTheDocument();
  await userEvent.type(code, '111111');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('This code is not right.')).toBeInTheDocument();
  expect(code).toHaveValue('');
  await userEvent.type(code, '222222');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('heading', { name: 'Activity' })).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/activity');
  expect(calls.filter(({ path }) => path.endsWith('verify-2fa')).at(-1)?.body).toEqual({ loginToken: 'lt', code: '222222' });

  await userEvent.click(screen.getByRole('button', { name: /Nila R/ }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
  expect(calls.some(({ path }) => path === '/admin/auth/logout')).toBe(true);
});

it('shows the key at the first sign-in, and starts again when it took too long', async () => {
  server({ setup: true, expired: true });
  openPage('/login');
  await password('right');
  expect(await screen.findByText('ABCD EFGH 2345')).toBeInTheDocument();
  expect(screen.getByTitle(/QR code/)).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText(/^Code/), '123456');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Start again.')).toBeInTheDocument();
  expect(screen.getByLabelText(/^Password/)).toHaveValue('');
});
