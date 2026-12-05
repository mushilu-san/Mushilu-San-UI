import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'description-list',
  name: 'Description list',
  group: 'data-display',
  selector: 'mui-description-list',
  apiClasses: ['DescriptionList'],
  summary: 'Term and value pairs.',
  description: ['Pass `items` with unique terms.'],
  whenToUse: ['Details of one record.'],
  whenNotToUse: [{ text: 'Tabular data. Use a table.' }],
  demos: [
    {
      id: 'description-list-basic',
      title: 'Basic',
      component: () =>
        import('./demos/description-list-basic.demo').then((m) => m.DescriptionListBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      {
        element: 'dl',
        role: 'native description list',
        notes: 'Terms and descriptions are paired.',
      },
    ],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
