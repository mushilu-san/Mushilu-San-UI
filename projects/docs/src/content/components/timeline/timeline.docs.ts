import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'timeline',
  name: 'Timeline',
  group: 'data-display',
  selector: 'mui-timeline',
  apiClasses: ['Timeline', 'TimelineItem'],
  summary: 'Events in order along a line.',
  description: ['Place `mui-timeline-item` rows in time order.'],
  whenToUse: ['Activity and history.'],
  whenNotToUse: [{ text: 'Tabular data. Use a table.' }],
  demos: [
    {
      id: 'timeline-basic',
      title: 'Basic',
      component: () => import('./demos/timeline-basic.demo').then((m) => m.TimelineBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [
      { element: 'mui-timeline', role: 'list', notes: 'Name it with `aria-label`.' },
      { element: 'item', role: 'listitem', notes: 'Marker is hidden.' },
    ],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
