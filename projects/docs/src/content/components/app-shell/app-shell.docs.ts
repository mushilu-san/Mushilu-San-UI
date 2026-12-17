import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'app-shell',
  name: 'App shell',
  group: 'layout',
  selector: 'mui-app-shell',
  apiClasses: ['AppShell'],
  summary:
    'The page frame: skip link, header, side navigation, bottom navigation on narrow screens and main content.',
  description: [
    'AppShell gives an application its frame. Pass `navItems` and bind `current`; the same entries show as a side navigation on wide screens and as a bottom bar on narrow ones. Project your logo into `muiShellBrand`, header buttons into `muiShellActions`, and the page into the default slot.',
    'An item with `href` renders a link; without it, a button. Both emit `navigate`, so you can route yourself. The current entry has `aria-current="page"`.',
    'Direction and language are inherited from the page. Set `dir="rtl"` and `lang` (for example `he-IL`) to switch the shell, and translate `navLabel` and `skipLabel`.',
  ],
  whenToUse: ['A multi-page application that needs the same frame on every page.'],
  whenNotToUse: [
    { text: 'A single marketing page. Use a site header.', alternative: 'site-header' },
  ],
  demos: [
    {
      id: 'app-shell-basic',
      title: 'Navigation and slots',
      component: () => import('./demos/app-shell-basic.demo').then((m) => m.AppShellBasicDemo),
    },
  ],
  guidelines: {
    do: ['Keep 3-5 navigation entries so the bottom bar fits.'],
    dont: ['Do not nest two app shells.'],
  },
  a11y: {
    roles: [
      {
        element: 'side and bottom navigation',
        role: 'navigation',
        notes: 'Both carry `navLabel`; only one is visible at a time.',
      },
      { element: 'content', role: 'main', notes: 'Target of the skip link.' },
    ],
    keyboard: [
      { keys: 'Tab', action: 'The skip link is the first stop; then header, navigation, content.' },
      { keys: 'Enter / Space', action: 'Opens the focused entry.' },
    ],
    notes: [],
  },
  tokens: [
    '--mui-color-surface',
    '--mui-color-border',
    '--mui-color-primary-subtle',
    '--mui-color-focus-ring',
  ],
  related: ['sidebar', 'mobile-nav', 'page-header'],
};
