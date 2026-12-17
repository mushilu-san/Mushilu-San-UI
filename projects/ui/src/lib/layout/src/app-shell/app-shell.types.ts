export interface ShellNavItem {
  /** Stable id. Matches `current`. */
  key: string;
  label: string;
  /** Renders a real link when set. Without it the item is a button and you handle `navigate`. */
  href?: string;
}

export type ShellDirection = 'rtl' | 'ltr';

export interface ShellNavigate {
  item: ShellNavItem;
  event: Event;
}
