import { Link } from 'react-router-dom';
import { AppLogo } from '@/components/layout/logo';
import type { NavItem } from '@/components/layout/navigation';
import { ROUTES } from '@/config/routes';
import { uiText } from '@/constants/ui-text';
import { cn } from '@/lib/cn';
import { AccountMenu } from './AccountMenu';

const focus = 'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** The parts of the console in one line. */
export function TopBar({ items, current }: { items: NavItem[]; current: NavItem | undefined }) {
  return (
    <header className="flex h-header shrink-0 items-center gap-5 md:h-12 border-b border-line bg-surface px-4 md:px-6">
      <Link to={ROUTES.home} aria-label="Retovix Owner" className={cn('flex shrink-0', focus)}><AppLogo small /></Link>
      <nav aria-label={uiText.mainMenu} className="hidden items-center gap-1 md:flex">
        {items.map((item) => {
          const active = item.id === current?.id;
          return (
            <Link
              key={item.id} to={item.to ?? '/'} aria-current={active ? 'true' : undefined}
              className={cn('flex h-control-sm items-center px-3 text-sm transition-colors pointer-coarse:h-control', focus, active ? 'bg-subtle font-semibold' : 'font-medium text-muted hover:bg-subtle hover:text-foreground')}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="ms-auto"><AccountMenu /></div>
    </header>
  );
}
