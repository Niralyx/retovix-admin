import { ActivityTable } from '@/features/activity';
import { useOpenShop } from '../hooks/useOpenShop';

export const ShopActivity = () => <ActivityTable shopId={useOpenShop().id} />;
