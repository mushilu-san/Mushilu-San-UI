import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'rating',
  name: 'Rating',
  group: 'forms',
  selector: 'mui-rating',
  apiClasses: ['Rating'],
  summary: 'A star score with optional half stars.',
  description: [
    'Bind `[(value)]` or a form control. `half` allows steps of 0.5 and `readonly` only displays.',
  ],
  whenToUse: ['Scoring or showing a score.'],
  whenNotToUse: [{ text: 'Free text entry. Use an input.' }],
  demos: [
    {
      id: 'rating-basic',
      title: 'Basic',
      component: () => import('./demos/rating-basic.demo').then((m) => m.RatingBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [{ element: 'host', role: 'slider', notes: 'Value text reads as n of max.' }],
    keyboard: [
      { keys: 'Arrow keys', action: 'Changes the score. Mirrored in right-to-left.' },
      { keys: 'Home / End', action: 'Zero or maximum.' },
    ],
    notes: ['Fully usable by keyboard.'],
  },
  tokens: ['--mui-color-input-border', '--mui-color-focus-ring'],
};
