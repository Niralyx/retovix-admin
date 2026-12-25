import { ClipboardList, Rocket, Store } from 'lucide-react';
import type { NavGroup } from '@/components/layout/navigation';
import { ROUTES } from './routes';

export const navigation: NavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'shops', label: 'Shops', to: ROUTES.shops, icon: Store },
      { id: 'releases', label: 'Releases', to: ROUTES.releases, icon: Rocket },
      { id: 'activity', label: 'Activity', to: ROUTES.activity, icon: ClipboardList },
    ],
  },
];
