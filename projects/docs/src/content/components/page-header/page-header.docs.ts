import type { ComponentDoc } from '../../types';

export const doc: ComponentDoc = {
  slug: 'page-header',
  name: 'Page header',
  group: 'layout',
  selector: 'mui-page-header',
  apiClasses: ['PageHeader'],
  summary: 'Page title, description and actions.',
  description: [
    'Renders a level 1 heading by default; set `level` to change it. Use `muiPageBreadcrumb` and `muiPageActions` slots.',
  ],
  whenToUse: ['The top of a page.'],
  whenNotToUse: [{ text: 'Tabular data. Use a table.' }],
  demos: [
    {
      id: 'page-header-basic',
      title: 'Basic',
      component: () => import('./demos/page-header-basic.demo').then((m) => m.PageHeaderBasicDemo),
    },
  ],
  guidelines: {
    do: ['Give it an accessible name.'],
    dont: ['Do not rely on color alone to convey meaning.'],
  },
  a11y: {
    roles: [{ element: 'title', role: 'heading level 1', notes: 'Use one per page.' }],
    keyboard: [],
    notes: ['Not interactive by itself.'],
  },
  tokens: ['--mui-color-text', '--mui-color-border'],
};
