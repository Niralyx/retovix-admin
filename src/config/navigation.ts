import { ClipboardList, Store } from 'lucide-react';
import type { NavGroup } from '@/components/layout/navigation';
import { ROUTES } from './routes';

export const navigation: NavGroup[] = [
  {
    id: 'main',
    items: [
      { id: 'shops', label: 'Shops', to: ROUTES.shops, icon: Store },
      { id: 'activity', label: 'Activity', to: ROUTES.activity, icon: ClipboardList },
    ],
  },
];
