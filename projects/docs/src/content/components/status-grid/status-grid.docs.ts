import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'status-grid',
  name: 'Status grid',
  group: 'data-display',
  selector: 'mui-status-grid',
  apiClasses: ['StatusGrid'],
  summary: 'A rows-by-columns matrix of colour-coded statuses that users cycle through.',
  description: [
    'StatusGrid shows one status per row and column, for example availability per person per day. You give it `rows`, `columns`, the list of `statuses` (value, label, colour token, symbol) and the current `cells`.',
    'The grid never changes your data. Click a cell, or press Space or Enter, to move to the next status (Shift goes back); number keys pick a status directly. `cellChange` emits one change, and `columnSet` emits when the user sets a whole column from its header menu. Per-row and per-column counts show by default.',
    'Each status has a symbol as well as a colour, so colour is never the only cue. Pass `labels` to translate the built-in text; set `dir="rtl"` on an ancestor and arrow keys follow the reading direction.',
  ],
  whenToUse: [
    'Marking the same set of statuses across many rows and dates.',
    'Quick bulk updates where a whole column gets one status.',
  ],
  whenNotToUse: [{ text: 'Free-form data per cell. Use an editable Table.', alternative: 'table' }],
  demos: [
    {
      id: 'status-grid-basic',
      title: 'Click, keyboard and whole-column set',
      component: () => import('./demos/status-grid-basic.demo').then((m) => m.StatusGridBasicDemo),
    },
  ],
  guidelines: {
    do: ['Pick distinct symbols for each status.', 'Keep the status list short (2-6).'],
    dont: ['Do not rely on colour alone.', 'Do not mutate `cells` in place: pass a new object.'],
  },
  a11y: {
    roles: [
      {
        element: 'host table',
        role: 'grid',
        notes: 'Named by `caption`. Cells are buttons named "row, column: status".',
      },
    ],
    keyboard: [
      {
        keys: 'Tab',
        action:
          'Moves into the grid: one cell is the tab stop (the last one focused), plus each column menu.',
      },
      {
        keys: 'Arrow keys / Home / End',
        action: 'Move between cells; left/right follow the reading direction.',
      },
      { keys: 'Space / Enter', action: 'Next status (Shift: previous).' },
      { keys: '1-9', action: 'Sets the status with that position in the list.' },
    ],
    notes: ['The column menu is a native select.'],
  },
  tokens: [
    '--mui-color-success-subtle',
    '--mui-color-danger-subtle',
    '--mui-color-warning-subtle',
    '--mui-color-border',
    '--mui-color-focus-ring',
  ],
  related: ['table', 'badge'],
};
