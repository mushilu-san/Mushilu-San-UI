import { screen } from '@testing-library/angular';
import { describe, expect, it, vi } from 'vitest';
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

  it('re-reads the path when items change after in-app navigation', async () => {
    const { rerender } = await renderTemplate(`<mui-toc [items]="items" />`, {
      imports: [Toc],
      componentProperties: { items },
    });
    const before = location.pathname;
    history.pushState({}, '', '/posts/b');
    try {
      await rerender({ componentProperties: { items: [{ id: 'z', text: 'Zeta', depth: 2 }] } });
      expect(screen.getByRole('link', { name: 'Zeta' })).toHaveAttribute('href', '/posts/b#z');
    } finally {
      history.pushState({}, '', before);
    }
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

  it('renders the title as a heading when headingLevel is set', async () => {
    await renderTemplate('<mui-toc [items]="items" headingLevel="3" collapsible />', {
      imports: [Toc],
      componentProperties: { items: [{ id: 'a', text: 'A', depth: 2 }] },
    });
    expect(screen.getByRole('heading', { level: 3, name: 'On this page' })).toBeInTheDocument();
  });

  it('uses the configured breakpoint for the collapsible media query', async () => {
    const mm = vi.fn().mockReturnValue({ matches: false });
    const orig = window.matchMedia;
    window.matchMedia = mm as unknown as typeof window.matchMedia;
    try {
      await renderTemplate('<mui-toc [items]="items" collapsible breakpoint="64rem" />', {
        imports: [Toc],
        componentProperties: { items: [{ id: 'a', text: 'A', depth: 2 }] },
      });
      expect(mm).toHaveBeenCalledWith('(min-width: 64rem)');
    } finally {
      window.matchMedia = orig;
    }
  });
});
