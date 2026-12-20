import { fireEvent, screen, waitFor } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderComponent, renderTemplate } from '../../../../core/testing';
import { Tree } from './tree';

const NODES = [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'a', label: 'a.ts' },
      { id: 'b', label: 'b.ts' },
    ],
  },
  { id: 'readme', label: 'README' },
  { id: 'lock', label: 'lock', disabled: true },
];

async function setup(attrs = '', dir = 'ltr') {
  const h = vi.fn();
  await renderTemplate(
    `<div dir="${dir}"><mui-tree label="Files" [nodes]="nodes" (selectedChange)="h($event)" ${attrs} /></div>`,
    { imports: [Tree], componentProperties: { nodes: NODES, h } },
  );
  const item = (name: string) => screen.getByRole('treeitem', { name: new RegExp(name) });
  return { h, item, user: userEvent.setup() };
}

describe('Tree', () => {
  it('has tree roles and one tab stop', async () => {
    const { item } = await setup();
    expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
    expect(item('src')).toHaveAttribute('tabindex', '0');
    expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    expect(item('README')).toHaveAttribute('tabindex', '-1');
    expect(item('README')).not.toHaveAttribute('aria-expanded');
  });

  it('expands, moves and collapses with arrow keys', async () => {
    const { item, user } = await setup();
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(item('a.ts')).toHaveFocus();
    expect(item('a.ts')).toHaveAttribute('aria-level', '2');
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.queryByRole('treeitem', { name: /a.ts/ })).toBeNull();
    await user.keyboard('{End}');
    expect(item('lock')).toHaveFocus();
    await user.keyboard('{Home}{ArrowDown}');
    expect(item('README')).toHaveFocus();
  });

  it('handles two keys before the view re-renders', async () => {
    const { item } = await setup();
    const src = item('src');
    fireEvent.keyDown(src, { key: 'ArrowRight' });
    fireEvent.keyDown(src, { key: 'ArrowRight' });
    expect(src).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(item('a.ts')).toHaveFocus());
  });

  it('mirrors arrows in RTL', async () => {
    const { item, user } = await setup('', 'rtl');
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects one node and skips disabled ones', async () => {
    const { h, item, user } = await setup();
    await user.click(item('README'));
    expect(h).toHaveBeenLastCalledWith(['readme']);
    expect(item('README')).toHaveAttribute('aria-selected', 'true');
    await user.click(item('lock'));
    expect(h).toHaveBeenCalledTimes(1);
  });

  it('selects several nodes in multiple mode', async () => {
    const { h, item, user } = await setup('selectionMode="multiple"');
    await user.click(item('README'));
    await user.click(item('src'));
    expect(h).toHaveBeenLastCalledWith(['readme', 'src']);
  });

  it('cascades checkboxes and shows mixed parents', async () => {
    const { h, item, user } = await setup('checkboxes [expanded]="[\'src\']"');
    await user.click(item('a.ts'));
    expect(item('src')).toHaveAttribute('aria-checked', 'mixed');
    await user.click(item('src'));
    expect(h).toHaveBeenLastCalledWith(['a', 'b']);
    await user.click(item('src'));
    expect(h).toHaveBeenLastCalledWith([]);
  });
});

describe('Tree big data (H-P-5b5c62)', () => {
  it('renders only a window of a 20,000-node tree and keeps keyboard focus working', async () => {
    const nodes = Array.from({ length: 20000 }, (_, i) => ({ id: `n${i}`, label: `Node ${i}` }));
    await renderComponent(Tree, { inputs: { nodes, label: 'Big', virtualHeight: 440 } });
    const items = screen.getAllByRole('treeitem');
    expect(items.length).toBeLessThan(40);
    items[0]?.focus();
    fireEvent.keyDown(items[0] as HTMLElement, { key: 'End' });
    // End jumps to the last node: it must be rendered (and therefore focusable) afterwards.
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByRole('treeitem', { name: /Node 19999/ })).toBeInTheDocument();
  });
});
