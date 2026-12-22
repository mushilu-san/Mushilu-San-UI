import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'entry-card',
  name: 'Entry card',
  group: 'data-display',
  selector: 'mui-entry-card',
  apiClasses: ['EntryCard'],
  summary: 'A listing card with a real heading, summary and meta row.',
  description: [
    'Set `headingLevel` to fit the page outline. With `href`, the title link covers the card. Set `lang` and `dir` on the element for mixed-language lists.',
  ],
  whenToUse: ['Article, project or product lists.'],
  whenNotToUse: [{ text: 'A free-form surface. Use Card.' }],
  demos: [
    {
      id: 'entry-card-basic',
      title: 'Basic',
      component: () => import('./demos/entry-card-basic.demo').then((m) => m.EntryCardBasicDemo),
    },
  ],
  a11y: {
    roles: [
      {
        element: 'host',
        role: '— (heading and link inside)',
        notes: 'The link is named by the title.',
      },
    ],
    keyboard: [],
    notes: ['The link is named by the title.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
