import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'code-block',
  name: 'Code block',
  group: 'primitives',
  selector: '[muiCodeBlock]',
  apiClasses: ['CodeBlock'],
  summary: 'Adds a copy button to code blocks in rendered HTML.',
  description: [
    'Put `muiCodeBlock` on the element that receives `[innerHTML]`. Import `styles/prose.css` for the frame layout.',
  ],
  whenToUse: ['Markdown or CMS content that contains `pre` elements.'],
  whenNotToUse: [{ text: 'A single command in a template. Use the Copy button.' }],
  demos: [
    {
      id: 'code-block-basic',
      title: 'Basic',
      component: () => import('./demos/code-block-basic.demo').then((m) => m.CodeBlockBasicDemo),
    },
  ],
  a11y: {
    roles: [
      {
        element: 'host',
        role: '—',
        notes: 'Each button is a native button and announces the copied state.',
      },
    ],
    keyboard: [],
    notes: ['Each button is a native button and announces the copied state.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
