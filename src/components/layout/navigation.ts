import type { ComponentType, SVGProps } from 'react';

/** Any icon component: Lucide, Tabler, your own SVG. */
export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  id: string;
  label: string;
  /** From ROUTES. Leave out for a parent that only opens its children. */
  to?: string;
  icon?: NavIcon;
  children?: NavItem[];
  badge?: string | number;
  /** Active only on exactly this path. */
  exact?: boolean;
  /** Full URL that opens in a new tab. */
  external?: string;
  /** Other paths that belong to this item. */
  alsoActive?: string[];
}

export interface NavGroup {
  id: string;
  label?: string;
  items: NavItem[];
}

export function isActive(item: NavItem, path: string): boolean {
  if (item.children?.some((child) => isActive(child, path))) return true;
  if (item.alsoActive?.includes(path)) return true;
  if (!item.to) return false;
  return path === item.to || (!item.exact && item.to !== '/' && path.startsWith(`${item.to}/`));
}
