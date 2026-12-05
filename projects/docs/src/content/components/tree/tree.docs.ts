import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'tree',
  name: 'Tree',
  group: 'data-display',
  selector: 'mui-tree',
  apiClasses: ['Tree'],
  summary: 'An expandable hierarchy with selection and optional checkboxes.',
  description: [
    'Pass `nodes` with unique ids. `selected` and `expanded` hold ids. With `checkboxes`, checking a parent checks its leaves.',
  ],
  whenToUse: ['Folders, categories and other nested data.'],
  whenNotToUse: [{ text: 'A flat list. Use a select or a list.' }],
  demos: [
    {
      id: 'tree-basic',
      title: 'Basic',
      component: () => import('./demos/tree-basic.demo').then((m) => m.TreeBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'list', role: 'tree', notes: 'Named by `label`.' },
      {
        element: 'node',
        role: 'treeitem',
        notes: 'Carries level, position, expanded and selected or checked state.',
      },
    ],
    keyboard: [
      { keys: 'ArrowUp / ArrowDown', action: 'Moves between visible nodes.' },
      {
        keys: 'ArrowRight / ArrowLeft',
        action: 'Expands or collapses. Mirrored in right-to-left.',
      },
      { keys: 'Home / End', action: 'First or last node.' },
      { keys: 'Enter / Space', action: 'Selects or checks the node.' },
    ],
    notes: ['Chevrons mirror in right-to-left.'],
  },
  tokens: ['--mui-color-primary-subtle', '--mui-color-focus-ring'],
};
