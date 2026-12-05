import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'multi-select',
  name: 'Multi select',
  group: 'forms',
  selector: 'mui-multi-select',
  apiClasses: ['MultiSelect'],
  summary: 'Picks several values from a filterable list and shows them as chips.',
  description: [
    'Bind `[(value)]` or a form control to an array of strings. `creatable` adds new values, so with no options it is a tag input. For server search, set `[filter]="false"` and update `options` on `searchChange`.',
  ],
  whenToUse: ['Choosing several values from a long list.'],
  whenNotToUse: [{ text: 'A single choice. Use a select.' }],
  demos: [
    {
      id: 'multi-select-basic',
      title: 'Basic',
      component: () =>
        import('./demos/multi-select-basic.demo').then((m) => m.MultiSelectBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'input', role: 'combobox', notes: 'Named by `label`.' },
      { element: 'list', role: 'listbox', notes: '`aria-multiselectable`.' },
    ],
    keyboard: [
      { keys: 'ArrowUp / ArrowDown', action: 'Moves between options.' },
      { keys: 'Enter', action: 'Selects or removes the active option.' },
      { keys: 'Backspace', action: 'Removes the last chip when the input is empty.' },
      { keys: 'Escape', action: 'Closes the list.' },
    ],
    notes: ['Each chip has a named remove button.'],
  },
  tokens: ['--mui-color-primary-subtle', '--mui-color-input-border', '--mui-color-focus-ring'],
};
