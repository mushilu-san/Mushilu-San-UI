import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { TreeSelect } from './tree-select';

const NODES = [
  { id: 'fruit', label: 'Fruit', children: [{ id: 'fig', label: 'Fig' }] },
  { id: 'nut', label: 'Nut' },
];

async function setup(attrs = '') {
  const control = new FormControl<string[]>([]);
  await renderTemplate(
    `<mui-tree-select label="Food" [nodes]="nodes" [formControl]="control" ${attrs} />`,
    {
      imports: [TreeSelect, ReactiveFormsModule],
      componentProperties: { nodes: NODES, control },
    },
  );
  const trigger = screen.getByRole('button', { name: /Food/ });
  return { control, trigger, user: userEvent.setup() };
}

describe('TreeSelect', () => {
  it('P-TS-lazy: does not build the tree until first opened', async () => {
    const { trigger, user } = await setup();
    expect(screen.queryByRole('tree')).toBeNull();
    await user.click(trigger);
    expect(screen.getByRole('tree')).toBeInTheDocument();
  });

  it('P-TS-flatten: shows labels of nested selections in document order', async () => {
    const control = new FormControl<string[]>(['nut', 'fig']);
    await renderTemplate(
      `<mui-tree-select label="Food" [nodes]="nodes" [formControl]="control" />`,
      {
        imports: [TreeSelect, ReactiveFormsModule],
        componentProperties: { nodes: NODES, control },
      },
    );
    expect(screen.getByRole('button', { name: /Food/ })).toHaveTextContent('Fig, Nut');
  });

  it('opens, focuses the tree, picks and returns focus', async () => {
    const { control, trigger, user } = await setup();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('treeitem', { name: /Fruit/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(control.value).toEqual(['nut']);
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Nut');
  });

  it('closes on Escape', async () => {
    const { trigger, user } = await setup();
    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('stays open with checkboxes', async () => {
    const { control, trigger, user } = await setup('checkboxes');
    await user.click(trigger);
    await user.click(screen.getByRole('treeitem', { name: /Fruit/ }));
    expect(control.value).toEqual(['fig']);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('does not open while disabled', async () => {
    const { control, trigger, user } = await setup();
    control.disable();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
