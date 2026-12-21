import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'toc',
  name: 'Table of contents',
  group: 'navigation',
  selector: 'mui-toc',
  apiClasses: ['Toc'],
  summary: 'Anchor links to the headings of a page.',
  description: [
    'Pass `items` with `id`, `text` and `depth`. With `collapsible`, the list starts closed on narrow screens.',
  ],
  whenToUse: ['Long articles and documentation pages.'],
  whenNotToUse: [{ text: 'Moving between pages. Use Nav link or Breadcrumb.' }],
  demos: [
    {
      id: 'toc-basic',
      title: 'Basic',
      component: () => import('./demos/toc-basic.demo').then((m) => m.TocBasicDemo),
    },
  ],
  a11y: {
    roles: [
      {
        element: 'host',
        role: 'navigation',
        notes: 'The navigation landmark is named by the label.',
      },
    ],
    keyboard: [],
    notes: ['The navigation landmark is named by the label.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
