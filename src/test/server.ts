import { vi } from 'vitest';

export interface Call {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
}
type Answer = [status: number, data?: unknown, code?: string, errors?: { field: string; message: string }[]];

/** Answers every request of the page; returns the list of them. */
export function fakeServer(answer: (call: Call) => Answer) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (address: string, init: RequestInit) => {
    const url = new URL(address);
    const call = { method: init.method ?? 'GET', path: url.pathname.replace(/^\/api/, ''), query: url.searchParams, body: typeof init.body === 'string' ? (JSON.parse(init.body) as unknown) : undefined };
    calls.push(call);
    const [status, data, code, errors] = answer(call);
    const body = status < 400 ? { success: true, message: 'Done', data } : { success: false, code, message: typeof data === 'string' ? data : 'Refused', errors };
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  });
  return calls;
}
