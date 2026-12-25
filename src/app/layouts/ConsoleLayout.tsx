import { UserMenu } from '@/components/layout/navbar';
import { navigation } from '@/config/navigation';
import { useAuth } from '@/features/auth';
import { AppLayout } from './AppLayout';

/** The frame around every page after signing in. */
export function ConsoleLayout() {
  const { user, signOut } = useAuth();
  return <AppLayout nav={navigation} filterable={false} navbar={{ right: user && <UserMenu user={user} onSignOut={() => void signOut().catch(() => undefined)} /> }} />;
}
