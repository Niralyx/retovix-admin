import { api, type ApiAnswer } from '@/services/api';

export type ShopStatus = 'provisioning' | 'provisioning_failed' | 'active' | 'suspended' | 'archived';
export type PlanCode = 'free' | 'standard' | 'professional' | 'premium';
export type Billing = 'monthly' | 'yearly';

export interface Subscription {
  plan: PlanCode;
  planName: string;
  billing: Billing;
  status: 'active' | 'trialing' | 'trial_ended';
  trialEndsAt: string | null;
  trialDaysLeft: number;
  currency: string;
  /** In paise, for all stores and the whole month or year. */
  perPeriodMinor: number;
}
/** What the owner asked us for. */
export interface PlanWish {
  plan: PlanCode;
  planName: string;
  billing: Billing;
  at: string;
  phone: string;
  note: string;
}
export interface ShopRow {
  id: string;
  number: string;
  name: string;
  businessType: string;
  status: ShopStatus;
  createdAt: string;
  owner: { name: string; email: string; phone: string };
  subscription: Subscription | null;
  /** Null: nothing, or it is answered. */
  planRequest: PlanWish | null;
  lastSaleAt: string | null;
  /** False: its database did not answer, so the last sale is not known. */
  reachable: boolean;
}
export interface Shop extends ShopRow {
  slug: string;
  phone: string;
  address: string[];
  gstin: string;
  currency: string;
  timezone: string;
  /** In that timezone. */
  today: string;
  stores: { id: string; name: string; city: string; active: boolean }[];
  /** With the owner. */
  people: number;
  suspension: { at: string; by: string; reason: string } | null;
}
export interface ShopList {
  items: ShopRow[];
  total: number;
  page: number;
  pageSize: number;
}
export interface ShopsQuery {
  search: string;
  status: string;
  /** Only shops that wait for an answer about a plan. */
  asked?: true | undefined;
  page: number;
}
export interface PlanRequest {
  plan: PlanCode;
  billing: Billing;
  /** `active`: paid. */
  status: 'trialing' | 'active';
  trialEndsOn: string | null;
  reason: string;
}
export interface SalesQuery {
  from: string;
  to: string;
  /** Undefined: all stores. */
  branchId: string | undefined;
}
export interface SalesSum {
  bills: number;
  sales: number;
  returns: number;
  /** Sales minus returns, with tax. */
  net: number;
  tax: number;
}
export interface ShopSalesReport {
  totals: SalesSum;
  /** Newest first, without days on which nothing happened. */
  days: (SalesSum & { date: string })[];
  payments: { method: 'cash' | 'card' | 'upi'; received: number; refunded: number; net: number }[];
}

const path = (id: string, rest = '') => `/admin/tenants/${encodeURIComponent(id)}${rest}`;

export const shopsService = {
  list: async (query: ShopsQuery, signal?: AbortSignal) => (await api.get<ApiAnswer<ShopList>>('/admin/tenants', { query: { ...query }, signal })).data,
  get: async (id: string, signal?: AbortSignal) => (await api.get<ApiAnswer<Shop>>(path(id), { signal })).data,
  sales: async (id: string, query: SalesQuery, signal?: AbortSignal) => (await api.get<ApiAnswer<ShopSalesReport>>(path(id, '/sales'), { query: { ...query }, signal })).data,
  suspend: async (id: string, reason: string) => (await api.post<ApiAnswer<Shop>>(path(id, '/suspend'), { reason })).data,
  reopen: async (id: string, reason: string) => (await api.post<ApiAnswer<Shop>>(path(id, '/reactivate'), { reason })).data,
  changePlan: async (id: string, request: PlanRequest) => (await api.put<ApiAnswer<Shop>>(path(id, '/subscription'), request)).data,
  plans: async (signal?: AbortSignal) => (await api.get<ApiAnswer<{ code: PlanCode; name: string }[]>>('/organization/plans', { signal, skipAuth: true })).data,
};
