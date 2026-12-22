import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'site-footer',
  name: 'Site footer',
  group: 'navigation',
  selector: 'mui-site-footer',
  apiClasses: ['SiteFooter'],
  summary: 'A page footer with about, link, legal and copyright slots.',
  description: [
    'Fill the `about`, `links`, `legal` and `copyright` slots. Columns stack on narrow screens.',
  ],
  whenToUse: ['The footer of a website.'],
  whenNotToUse: [{ text: 'The footer of a card or dialog.' }],
  demos: [
    {
      id: 'site-footer-basic',
      title: 'Basic',
      component: () => import('./demos/site-footer-basic.demo').then((m) => m.SiteFooterBasicDemo),
    },
  ],
  a11y: {
    roles: [
      {
        element: 'host',
        role: 'contentinfo',
        notes: 'Give each links nav its own accessible name.',
      },
    ],
    keyboard: [],
    notes: ['Give each links nav its own accessible name.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
