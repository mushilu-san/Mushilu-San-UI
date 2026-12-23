import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'hero',
  name: 'Hero',
  group: 'layout',
  selector: 'mui-hero',
  apiClasses: ['Hero'],
  summary: 'Page opener with name, headline, facts, actions and photo.',
  description: [
    'Renders a level 1 heading by default. Use `[slot=facts]`, `[slot=actions]` and `[slot=media]`.',
  ],
  whenToUse: ['The top of a home or profile page.'],
  whenNotToUse: [{ text: 'An application screen title. Use a page header.' }],
  demos: [
    {
      id: 'hero-basic',
      title: 'Basic',
      component: () => import('./demos/hero-basic.demo').then((m) => m.HeroBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give the photo meaningful alt text.'],
    dont: ['Do not use more than one level 1 heading per page.'],
  },
  a11y: {
    roles: [{ element: 'title', role: 'heading level 1', notes: 'Use one per page.' }],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-text-muted'],
};
