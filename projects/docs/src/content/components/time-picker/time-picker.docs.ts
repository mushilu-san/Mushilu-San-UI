import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'time-picker',
  name: 'Time picker',
  group: 'forms',
  selector: 'mui-time-picker',
  apiClasses: ['TimePicker'],
  summary: 'Picks an hour and a minute.',
  description: ['The value is a 24-hour `HH:mm` string. `minuteStep` thins the minute list.'],
  whenToUse: ['Appointment and schedule times.'],
  whenNotToUse: [{ text: 'Free text entry. Use an input.' }],
  demos: [
    {
      id: 'time-picker-basic',
      title: 'Basic',
      component: () => import('./demos/time-picker-basic.demo').then((m) => m.TimePickerBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'host', role: 'group', notes: 'Named by `label`.' },
      { element: 'selects', role: 'combobox', notes: 'Native selects.' },
    ],
    keyboard: [
      { keys: 'Arrow keys', action: 'Changes the focused select.' },
      { keys: 'Tab', action: 'Moves from hour to minute.' },
    ],
    notes: ['Uses native controls where possible.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-focus-ring'],
};
