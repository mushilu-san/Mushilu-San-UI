import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'color-picker',
  name: 'Color picker',
  group: 'forms',
  selector: 'mui-color-picker',
  apiClasses: ['ColorPicker'],
  summary: 'Preset swatches and a hex field.',
  description: ['The value is `#rrggbb` or empty. Pass your own `swatches`.'],
  whenToUse: ['Choosing a brand or label color.'],
  whenNotToUse: [{ text: 'Free text entry. Use an input.' }],
  demos: [
    {
      id: 'color-picker-basic',
      title: 'Basic',
      component: () =>
        import('./demos/color-picker-basic.demo').then((m) => m.ColorPickerBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'swatches', role: 'radiogroup', notes: 'Each swatch is named by its hex code.' },
      { element: 'field', role: 'textbox', notes: 'Invalid text sets `aria-invalid`.' },
    ],
    keyboard: [
      { keys: 'Arrow keys', action: 'Moves between swatches.' },
      { keys: 'Enter / Space', action: 'Selects the swatch.' },
    ],
    notes: ['Fully usable by keyboard.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-focus-ring'],
};
