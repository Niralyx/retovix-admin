import { LogOut } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { uiText } from '@/constants/ui-text';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/hooks/useTheme';

/** Who is signed in, the look, and the way out. */
export function AccountMenu() {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  if (!user) return null;
  return (
    <DropdownMenu
      placement="bottom-end"
      header={<div className="max-w-56 text-sm"><p className="truncate font-medium">{user.name}</p><p className="truncate text-muted">{user.email}</p></div>}
      items={[
        { label: 'Dark look', checked: theme === 'dark', onSelect: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
        { label: 'Sign out', icon: LogOut, onSelect: () => void signOut().catch(() => undefined) },
      ]}
      trigger={(props) => (
        <button type="button" {...props} aria-label={uiText.account(user.name)} className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          <Avatar decorative size="sm" name={user.name} />
        </button>
      )}
    />
  );
}
