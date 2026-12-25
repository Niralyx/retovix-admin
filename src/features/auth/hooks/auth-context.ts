import { createContext, useContext } from 'react';
import type { AdminUser } from '../services/auth.service';

export interface Auth {
  /** error: the server could not be reached while restoring. */
  status: 'loading' | 'signedIn' | 'signedOut' | 'error';
  user: AdminUser | null;
  /** The second step, after the password. */
  signIn: (loginToken: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
}

export const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs AuthProvider');
  return auth;
}
