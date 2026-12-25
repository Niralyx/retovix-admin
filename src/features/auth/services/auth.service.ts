import { api, type ApiAnswer } from '@/services/api';
import { session } from '@/services/session';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
}
export interface Credentials {
  email: string;
  password: string;
}
export interface LoginStep {
  loginToken: string;
  /** At the first sign-in: what the authenticator app needs. */
  setup: { secret: string; uri: string } | null;
}

const me = async () => (await api.get<ApiAnswer<AdminUser>>('/admin/auth/me')).data;

export const authService = {
  login: async (credentials: Credentials) => (await api.post<ApiAnswer<LoginStep>>('/admin/auth/login', credentials, { skipAuth: true })).data,

  async verify(loginToken: string, code: string): Promise<AdminUser> {
    const { data } = await api.post<ApiAnswer<{ accessToken: string }>>('/admin/auth/verify-2fa', { loginToken, code }, { skipAuth: true });
    session.setToken(data.accessToken);
    return me();
  },

  /** The person signed in before a reload, or null. Throws when the server is unreachable. */
  async restore(): Promise<AdminUser | null> {
    return (await api.refresh()) ? me() : null;
  },

  /** Asks the server whether the session still exists. An ended one is announced through `session.onEnd`. */
  async check(): Promise<void> {
    await me();
  },

  async signOut(): Promise<void> {
    await api.post('/admin/auth/logout', undefined, { skipAuth: true });
  },
};
