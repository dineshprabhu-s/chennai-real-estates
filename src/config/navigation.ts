export interface NavigationItem {
  label: string;
  href: string;
  exact?: boolean;
  /** Extra path prefixes that should mark this item active. */
  activePrefixes?: string[];
}

export const publicNavigation: NavigationItem[] = [
  { label: "Home", href: "/", exact: true },
  { label: "Areas", href: "/areas", activePrefixes: ["/properties"] },
  { label: "How it works", href: "/how-it-works" },
  { label: "Contact", href: "/contact" },
];

/**
 * Shared active-state rule for the desktop and mobile menus.
 *
 * Areas stays active on property detail pages because properties are browsed
 * through an area, while individual property URLs remain unchanged.
 */
export function isNavigationItemActive(
  item: NavigationItem,
  pathname: string,
): boolean {
  if (item.exact) {
    return pathname === item.href;
  }

  const prefixes = item.activePrefixes ?? [];

  return (
    pathname === item.href ||
    pathname.startsWith(`${item.href}/`) ||
    prefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  );
}
