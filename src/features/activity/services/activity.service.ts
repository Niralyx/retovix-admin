import { api, type ApiAnswer } from '@/services/api';

export type ActivityAction = 'signed_in' | 'admin_saved' | 'admin_removed' | 'shop_suspended' | 'shop_reopened' | 'plan_changed' | 'sales_viewed' | 'release_saved' | 'release_published' | 'release_deleted';

export interface Activity {
  id: string;
  at: string;
  admin: string;
  action: ActivityAction;
  /** Null and empty: not about a shop. */
  shopId: string | null;
  shop: string;
  details: string;
  reason: string;
  ip: string;
}
export interface ActivityList {
  items: Activity[];
  total: number;
  page: number;
  pageSize: number;
}
export interface ActivityQuery {
  shopId?: string | undefined;
  page: number;
}

export const activityService = {
  list: async (query: ActivityQuery, signal?: AbortSignal) => (await api.get<ApiAnswer<ActivityList>>('/admin/audit-logs', { query: { ...query }, signal })).data,
};
