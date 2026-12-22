import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'heading',
  name: 'Heading',
  group: 'data-display',
  selector: 'h2[muiHeading]',
  apiClasses: ['Heading'],
  summary: 'Heading styles on real h1 to h6 elements.',
  description: [
    'Add `muiHeading` to a native heading so the outline is right in the HTML. Use `size` to change only the look.',
  ],
  whenToUse: ['Page, section and card titles.'],
  whenNotToUse: [
    {
      text: 'Styling a whole article body. Add the `mui-prose` class from `styles/prose.css` instead.',
    },
  ],
  demos: [
    {
      id: 'heading-basic',
      title: 'Basic',
      component: () => import('./demos/heading-basic.demo').then((m) => m.HeadingBasicDemo),
    },
  ],
  a11y: {
    roles: [
      {
        element: 'host',
        role: 'heading',
        notes: 'The native element provides the role and level.',
      },
    ],
    keyboard: [],
    notes: ['The native element provides the role and level.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
