import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { MultiSelect } from './multi-select';

const OPTIONS = [
  { value: 'il', label: 'Israel' },
  { value: 'it', label: 'Italy' },
  { value: 'fr', label: 'France', disabled: true },
];

async function setup(attrs = '', value: string[] = []) {
  const control = new FormControl<string[]>(value);
  const search = vi.fn();
  await renderTemplate(
    `<mui-multi-select label="Countries" [options]="options" [formControl]="control" (searchChange)="search($event)" ${attrs} />`,
    {
      imports: [MultiSelect, ReactiveFormsModule],
      componentProperties: { options: OPTIONS, control, search },
    },
  );
  const input = screen.getByRole('combobox', { name: 'Countries' });
  return { control, search, input, user: userEvent.setup() };
}

describe('MultiSelect', () => {
  it('opens a multiselectable listbox and picks with the keyboard', async () => {
    const { control, input, user } = await setup();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(control.value).toEqual(['it']);
    expect(screen.getByRole('option', { name: /Italy/ })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Enter}');
    expect(control.value).toEqual([]);
  });

  it('filters by typed text and reports the search', async () => {
    const { search, input, user } = await setup();
    await user.type(input, 'ita');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(search).toHaveBeenLastCalledWith('ita');
  });

  it('does not pick a disabled option', async () => {
    const { control, input, user } = await setup();
    await user.click(input);
    await user.click(screen.getByRole('option', { name: /France/ }));
    expect(control.value).toEqual([]);
  });

  it('removes values by chip button, Backspace and clear', async () => {
    const { control, input, user } = await setup('clearable', ['il', 'it']);
    await user.click(screen.getByRole('button', { name: 'Remove Israel' }));
    expect(control.value).toEqual(['it']);
    await user.click(input);
    await user.keyboard('{Backspace}');
    expect(control.value).toEqual([]);
    control.setValue(['il']);
    await user.click(await screen.findByRole('button', { name: 'Clear all' }));
    expect(control.value).toEqual([]);
  });

  it('creates new values with Enter and comma', async () => {
    const { control, input, user } = await setup('creatable');
    await user.type(input, 'Peru{Enter}');
    await user.type(input, 'Chile,');
    expect(control.value).toEqual(['Peru', 'Chile']);
    expect(input).toHaveValue('');
  });

  it('closes on Escape and shows loading state', async () => {
    const { input, user } = await setup('loading');
    await user.click(input);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('ignores changes while disabled', async () => {
    const { control, input, user } = await setup('', ['il']);
    control.disable();
    await user.click(screen.getByRole('button', { name: 'Remove Israel' }));
    expect(control.value).toEqual(['il']);
    expect(input).toHaveAttribute('aria-disabled', 'true');
  });

  it('H-C-afbf26: ArrowUp at the first option clamps instead of wrapping', async () => {
    const { control, input, user } = await setup();
    input.focus();
    await user.keyboard('{ArrowDown}{ArrowUp}{ArrowUp}{Enter}');
    expect(control.value).toEqual(['il']);
  });
});

describe('MultiSelect big data (H-P-5b5c62)', () => {
  it('windows long lists: renders far fewer options than the data and reports set size', async () => {
    const many = Array.from({ length: 20000 }, (_, i) => ({ value: `v${i}`, label: `Item ${i}` }));
    const control = new FormControl<string[]>([]);
    await renderTemplate(
      '<mui-multi-select label="Big" [options]="options" [formControl]="control" />',
      {
        imports: [MultiSelect, ReactiveFormsModule],
        componentProperties: { options: many, control },
      },
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: 'Big' }));
    const rendered = screen.getAllByRole('option');
    expect(rendered.length).toBeLessThan(40);
    expect(rendered[0]?.getAttribute('aria-setsize')).toBe('20000');
    expect(rendered[0]?.getAttribute('aria-posinset')).toBe('1');
  });

  it('keeps keyboard selection working in a windowed list', async () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({ value: `v${i}`, label: `Item ${i}` }));
    const control = new FormControl<string[]>([]);
    await renderTemplate(
      '<mui-multi-select label="Big" [options]="options" [formControl]="control" />',
      {
        imports: [MultiSelect, ReactiveFormsModule],
        componentProperties: { options: many, control },
      },
    );
    const user = userEvent.setup();
    const input = screen.getByRole('combobox', { name: 'Big' });
    input.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    expect(control.value).toEqual(['v2']);
  });
});
