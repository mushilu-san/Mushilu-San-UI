import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Toc } from './toc';

const items = [
  { id: 'a', text: 'Alpha', depth: 2 },
  { id: 'b', text: 'Beta', depth: 3 },
];

describe('Toc', () => {
  const render = (attrs = '') =>
    renderTemplate(`<mui-toc [items]="items" ${attrs} />`, {
      imports: [Toc],
      componentProperties: { items },
    });

  it('is a named navigation with anchors on the current path', async () => {
    await render();
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Alpha' })).toHaveAttribute(
      'href',
      `${location.pathname}#a`,
    );
  });

  it('indents deeper items', async () => {
    await render();
    const li = screen.getByRole('link', { name: 'Beta' }).parentElement as HTMLElement;
    expect(li.style.getPropertyValue('--mui-toc-indent')).toBe('1');
  });

  it('uses a disclosure when collapsible', async () => {
    await render('collapsible');
    expect(document.querySelector('details summary')).toHaveTextContent('On this page');
  });
});
