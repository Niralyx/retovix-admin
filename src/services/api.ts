import { env } from '@/config/env';
import { createApiClient } from './api-client';
import { ApiError } from './api-error';
import { session } from './session';

/** The shape of every successful answer. */
export interface ApiAnswer<T> {
  success: true;
  message: string;
  data: T;
}

/** The client every feature service uses. */
export const api = createApiClient({
  baseUrl: env.apiUrl,
  getToken: session.getToken,
  onSessionEnd: session.end,
  refresh: async () => {
    try {
      const { data } = await api.post<ApiAnswer<{ accessToken: string }>>('/admin/auth/refresh', undefined, { skipAuth: true });
      session.setToken(data.accessToken);
      return data.accessToken;
    } catch (error) {
      // Only a clear "no" ends the session. Network failures do not.
      if (error instanceof ApiError && [400, 401, 403].includes(error.status)) {
        session.setToken(null);
        return null;
      }
      throw error;
    }
  },
});
