import { Link } from 'react-router-dom';
import type { NavItem } from '@/components/layout/navigation';
import { uiText } from '@/constants/ui-text';
import { cn } from '@/lib/cn';

/** The parts of the console for the thumb. */
export function PhoneBar({ items, current }: { items: NavItem[]; current: NavItem | undefined }) {
  return (
    <nav aria-label={uiText.mainMenu} className="flex shrink-0 items-stretch border-t border-line bg-surface px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map(({ id, to, label, icon: Icon }) => {
        const active = id === current?.id;
        return (
          <Link
            key={id} to={to ?? '/'} aria-current={active ? 'true' : undefined}
            className={cn('flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus', active ? 'font-semibold' : 'text-muted')}
          >
            {Icon && <Icon aria-hidden className="size-5" strokeWidth={active ? 2 : 1.5} />}
            <span className="max-w-full truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
