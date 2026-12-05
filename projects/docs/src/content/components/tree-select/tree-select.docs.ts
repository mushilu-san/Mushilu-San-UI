import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'tree-select',
  name: 'Tree select',
  group: 'data-display',
  selector: 'mui-tree-select',
  apiClasses: ['TreeSelect'],
  summary: 'A dropdown field whose choices are a tree.',
  description: ['Bind `[(value)]` or a form control to an array of node ids.'],
  whenToUse: ['Picking from nested categories in a form.'],
  whenNotToUse: [{ text: 'A flat list. Use a select or a list.' }],
  demos: [
    {
      id: 'tree-select-basic',
      title: 'Basic',
      component: () => import('./demos/tree-select-basic.demo').then((m) => m.TreeSelectBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'trigger', role: 'button', notes: '`aria-haspopup="tree"` and `aria-expanded`.' },
      { element: 'panel', role: 'tree', notes: 'See Tree.' },
    ],
    keyboard: [
      { keys: 'Enter / Space', action: 'Opens the panel.' },
      { keys: 'Escape', action: 'Closes and returns focus to the trigger.' },
    ],
    notes: ['Chevrons mirror in right-to-left.'],
  },
  tokens: ['--mui-color-primary-subtle', '--mui-color-focus-ring'],
};
