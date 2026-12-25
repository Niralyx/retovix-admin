import { useOutletContext } from 'react-router-dom';
import type { Shop } from '../services/shops.service';

/** The shop that ShopPage has loaded, for the pages inside it. */
export const useOpenShop = () => useOutletContext<Shop>();
