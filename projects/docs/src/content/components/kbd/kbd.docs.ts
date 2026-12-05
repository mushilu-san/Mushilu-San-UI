import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'kbd',
  name: 'Kbd',
  group: 'primitives',
  selector: 'kbd[muiKbd]',
  apiClasses: ['Kbd'],
  summary: 'Styles a keyboard key.',
  description: ['Add `muiKbd` to a native `<kbd>` element.'],
  whenToUse: ['Showing keyboard shortcuts.'],
  whenNotToUse: [{ text: 'Tabular data. Use a table.' }],
  demos: [
    {
      id: 'kbd-basic',
      title: 'Basic',
      component: () => import('./demos/kbd-basic.demo').then((m) => m.KbdBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [{ element: 'kbd', role: 'none', notes: 'Native element, read as text.' }],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
