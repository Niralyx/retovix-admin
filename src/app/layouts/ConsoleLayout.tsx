import { useLocation } from 'react-router-dom';
import { isActive } from '@/components/layout/navigation';
import { navigation } from '@/config/navigation';
import { AppLayout } from './AppLayout';
import { PhoneBar } from './console/PhoneBar';
import { TopBar } from './console/TopBar';

const items = navigation.flatMap((group) => group.items);

/** The frame around every page after signing in: a bar on top, and one for the thumb on phones. */
export function ConsoleLayout() {
  const { pathname } = useLocation();
  const current = items.find((item) => isActive(item, pathname));
  return <AppLayout nav={navigation} menu={false} topbar={<TopBar items={items} current={current} />} bottom={<PhoneBar items={items} current={current} />} />;
}
