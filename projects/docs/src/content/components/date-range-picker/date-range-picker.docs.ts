import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'date-range-picker',
  name: 'Date range picker',
  group: 'forms',
  selector: 'mui-date-range-picker',
  apiClasses: ['DateRangePicker'],
  summary: 'Picks a start and an end date.',
  description: [
    'Bind `[(value)]` or a form control to `{ start, end }`. Each side limits the other.',
  ],
  whenToUse: ['Stays, reports and other periods.'],
  whenNotToUse: [{ text: 'Free text entry. Use an input.' }],
  demos: [
    {
      id: 'date-range-picker-basic',
      title: 'Basic',
      component: () =>
        import('./demos/date-range-picker-basic.demo').then((m) => m.DateRangePickerBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [{ element: 'host', role: 'group', notes: 'Name it with `aria-label`.' }],
    keyboard: [
      { keys: 'Enter / Space', action: 'Opens a calendar.' },
      { keys: 'Arrow keys', action: 'Moves between days.' },
      { keys: 'Escape', action: 'Closes the calendar.' },
    ],
    notes: ['Uses native controls where possible.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-focus-ring'],
};
