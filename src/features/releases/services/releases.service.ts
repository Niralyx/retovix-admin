import { api, type ApiAnswer } from '@/services/api';

export type ReleaseStatus = 'planned' | 'in_progress' | 'testing' | 'on_hold' | 'released';
export type EntryCategory = 'feature' | 'improvement' | 'fix' | 'design' | 'performance' | 'security' | 'breaking';
export type ReleasePriority = 'high' | 'medium' | 'low';

export interface ReleaseEntry {
  category: EntryCategory;
  text: string;
}
export interface ReleaseRequest {
  number: string;
  name: string;
  description: string;
  status: ReleaseStatus;
  /** Null until it is released. */
  releaseDate: string | null;
  expected: string;
  priority: ReleasePriority;
  /** False: shops do not see it. */
  visible: boolean;
  entries: ReleaseEntry[];
}
export interface Release extends ReleaseRequest {
  id: string;
  createdAt: string;
  updatedAt: string;
}

const path = (id: string, rest = '') => `/admin/releases/${encodeURIComponent(id)}${rest}`;

export const releasesService = {
  list: async (signal?: AbortSignal) => (await api.get<ApiAnswer<Release[]>>('/admin/releases', { signal })).data,
  get: async (id: string, signal?: AbortSignal) => (await api.get<ApiAnswer<Release>>(path(id), { signal })).data,
  /** Without an id it is a new one. */
  save: async (id: string | undefined, request: ReleaseRequest) => (id ? await api.put<ApiAnswer<Release>>(path(id), request) : await api.post<ApiAnswer<Release>>('/admin/releases', request)).data,
  publish: async (id: string, releaseDate: string) => (await api.post<ApiAnswer<Release>>(path(id, '/publish'), { releaseDate })).data,
  remove: async (id: string) => { await api.delete(path(id)); },
};
