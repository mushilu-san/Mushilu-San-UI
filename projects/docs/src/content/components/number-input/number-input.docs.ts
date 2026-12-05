import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'number-input',
  name: 'Number input',
  group: 'forms',
  selector: 'mui-number-input',
  apiClasses: ['NumberInput'],
  summary: 'A number field with stepper buttons and limits.',
  description: [
    'The value is a number or `null`. Set `min`, `max`, `step` and `Intl.NumberFormat` options in `format`.',
  ],
  whenToUse: ['Quantities and amounts.'],
  whenNotToUse: [{ text: 'Free text entry. Use an input.' }],
  demos: [
    {
      id: 'number-input-basic',
      title: 'Basic',
      component: () =>
        import('./demos/number-input-basic.demo').then((m) => m.NumberInputBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [{ element: 'input', role: 'spinbutton', notes: 'Carries value, min and max.' }],
    keyboard: [
      { keys: 'ArrowUp / ArrowDown', action: 'One step.' },
      { keys: 'PageUp / PageDown', action: 'Ten steps.' },
      { keys: 'Home / End', action: 'Minimum or maximum.' },
    ],
    notes: ['Fully usable by keyboard.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-focus-ring'],
};
