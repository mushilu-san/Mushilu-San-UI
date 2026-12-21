import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'meta',
  name: 'Meta line',
  group: 'primitives',
  selector: 'mui-meta',
  apiClasses: ['Meta'],
  summary: 'A line of metadata items separated by dots.',
  description: [
    'Each child element is one item. The separators are decorative and are not read aloud.',
  ],
  whenToUse: ['Date, updated date and reading time under a title.'],
  whenNotToUse: [{ text: 'Actions or navigation. Use buttons or a Breadcrumb.' }],
  demos: [
    {
      id: 'meta-basic',
      title: 'Basic',
      component: () => import('./demos/meta-basic.demo').then((m) => m.MetaBasicDemo),
    },
  ],
  a11y: {
    roles: [
      { element: 'host', role: '—', notes: 'Items are read in order, without the separators.' },
    ],
    keyboard: [],
    notes: ['Items are read in order, without the separators.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
