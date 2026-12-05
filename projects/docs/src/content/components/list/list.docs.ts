import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'list',
  name: 'List',
  group: 'data-display',
  selector: 'mui-list',
  apiClasses: ['List', 'ListItem'],
  summary: 'Rows with a title, a description and slots.',
  description: ['`muiListStart` and `muiListEnd` place icons or actions on a row.'],
  whenToUse: ['Settings, files and other rows.'],
  whenNotToUse: [{ text: 'Tabular data. Use a table.' }],
  demos: [
    {
      id: 'list-basic',
      title: 'Basic',
      component: () => import('./demos/list-basic.demo').then((m) => m.ListBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'mui-list', role: 'list', notes: 'Name it with `aria-label`.' },
      { element: 'mui-list-item', role: 'listitem', notes: 'Controls go in the slots.' },
    ],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
