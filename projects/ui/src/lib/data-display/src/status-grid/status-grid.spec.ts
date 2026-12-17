import { fireEvent, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { StatusGrid } from './status-grid';
import type { StatusGridStatus } from './status-grid.types';

const STATUSES: StatusGridStatus[] = [
  { value: 'present', label: 'Present', color: 'success', symbol: '✓' },
  { value: 'absent', label: 'Absent', color: 'danger', symbol: '✗' },
  { value: 'unknown', label: 'Unknown', color: 'neutral', symbol: '?' },
];
const ROWS = [
  { id: 'a', label: 'Dana' },
  { id: 'b', label: 'Moshe' },
];
const DATES = [
  { key: '2027-02-08', label: '8/2' },
  { key: '2027-02-09', label: '9/2' },
];
const CELLS = {
  a: { '2027-02-08': 'present', '2027-02-09': 'absent' },
  b: { '2027-02-08': 'present' },
};

const render = (extra: Record<string, unknown> = {}, on: Record<string, unknown> = {}) =>
  renderComponent(StatusGrid, {
    inputs: { rows: ROWS, columns: DATES, statuses: STATUSES, cells: CELLS, ...extra },
    on,
  });

describe('StatusGrid', () => {
  it('is a labelled grid with a row header per person and a column header per date', async () => {
    await render({ caption: 'Status grid Feb' });
    expect(screen.getByRole('grid', { name: 'Status grid Feb' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Dana' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /8\/2/ })).toBeInTheDocument();
  });

  it('each cell has a descriptive name with the status label or "Not set"', async () => {
    await render();
    expect(screen.getByRole('button', { name: 'Dana, 8/2: Present' })).toHaveTextContent('✓');
    expect(screen.getByRole('button', { name: 'Moshe, 9/2: Not set' })).toBeInTheDocument();
  });

  it('click cycles to the next status; shift-click goes back; unset starts at the first', async () => {
    const cellChange = vi.fn();
    await render({}, { cellChange });
    await userEvent.click(screen.getByRole('button', { name: 'Dana, 8/2: Present' }));
    expect(cellChange).toHaveBeenLastCalledWith({
      rowId: 'a',
      column: '2027-02-08',
      value: 'absent',
      previous: 'present',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Dana, 9/2: Absent' }), { shiftKey: true });
    expect(cellChange).toHaveBeenLastCalledWith({
      rowId: 'a',
      column: '2027-02-09',
      value: 'present',
      previous: 'absent',
    });
    await userEvent.click(screen.getByRole('button', { name: 'Moshe, 9/2: Not set' }));
    expect(cellChange).toHaveBeenLastCalledWith({
      rowId: 'b',
      column: '2027-02-09',
      value: 'present',
      previous: null,
    });
  });

  it('Space cycles, number keys pick a status, arrows move focus, one cell in the tab order', async () => {
    const cellChange = vi.fn();
    await render({}, { cellChange });
    const first = screen.getByRole('button', { name: 'Dana, 8/2: Present' });
    expect(document.querySelectorAll('button.mui-sg__cell[tabindex="0"]')).toHaveLength(1);
    // modifier+digit is left to the browser
    await userEvent.click(first);
    cellChange.mockClear();
    first.focus();
    await userEvent.keyboard('{Control>}2{/Control}');
    expect(cellChange).not.toHaveBeenCalled();
    first.focus();
    await userEvent.keyboard(' ');
    expect(cellChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'absent' }));
    await userEvent.keyboard('3');
    expect(cellChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: 'unknown' }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Moshe, 8/2: Present' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: /Moshe, 9\/2/ })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('button', { name: /Moshe, 8\/2/ })).toHaveFocus();
    // roving tabindex follows the focused cell
    expect(document.querySelectorAll('button.mui-sg__cell[tabindex="0"]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Moshe, 8\/2/ })).toHaveAttribute('tabindex', '0');
  });

  it('arrow keys follow the reading direction in rtl', async () => {
    const { container } = await render();
    (container.querySelector('mui-status-grid') ?? container).setAttribute('dir', 'rtl');
    screen.getByRole('button', { name: 'Dana, 8/2: Present' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: /Dana, 9\/2/ })).toHaveFocus();
  });

  it('does not emit when the value is unchanged', async () => {
    const cellChange = vi.fn();
    await render({ statuses: [STATUSES[0]!] }, { cellChange });
    await userEvent.click(screen.getByRole('button', { name: 'Dana, 8/2: Present' }));
    expect(cellChange).not.toHaveBeenCalled();
  });

  it('column select emits columnSet and resets', async () => {
    const columnSet = vi.fn();
    await render({}, { columnSet });
    const sel = screen.getByRole('combobox', {
      name: 'Set whole column: 9/2',
    }) as HTMLSelectElement;
    await userEvent.selectOptions(sel, 'present');
    expect(columnSet).toHaveBeenCalledWith({ column: '2027-02-09', value: 'present' });
    expect(sel.value).toBe('');
  });

  it('shows per-row and per-column counts', async () => {
    await render();
    const text = (document.body.textContent ?? '').replace(/\s+/g, '');
    expect(text).toContain('Present2'); // column 8/2: two present
    expect(document.querySelectorAll('tbody td.mui-sg__totals')).toHaveLength(2);
    expect(document.querySelectorAll('tbody td.mui-sg__totals')[0]?.textContent).toContain(
      'Present 1',
    );
    expect(document.querySelectorAll('tbody td.mui-sg__totals')[0]?.textContent).toContain(
      'Absent 1',
    );
  });

  it('showCounts=false hides totals', async () => {
    await render({ showCounts: false });
    expect(document.querySelector('.mui-sg__totals')).toBeNull();
  });

  it('readonly renders non-interactive cells and no column select', async () => {
    await render({ readonly: true });
    expect(screen.queryByRole('button', { name: /Dana, 8\/2/ })).toBeNull();
    expect(screen.getByRole('img', { name: 'Dana, 8/2: Present' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('ignores values that are not in the status list', async () => {
    await render({ cells: { a: { '2027-02-08': 'bogus' } } });
    expect(screen.getByRole('button', { name: 'Dana, 8/2: Not set' })).toBeInTheDocument();
  });

  it('labels input translates built-in text', async () => {
    await render({ labels: { notSet: 'לא הוגדר', total: 'סה״כ' } });
    expect(screen.getByRole('button', { name: 'Moshe, 9/2: לא הוגדר' })).toBeInTheDocument();
  });

  it('leaves Alt/Ctrl/Meta + arrows, Home and End to the browser', async () => {
    await render();
    const first = screen.getByRole('button', { name: 'Dana, 8/2: Present' });
    first.focus();
    for (const init of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }]) {
      for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'Home', 'End']) {
        const ev = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
        first.dispatchEvent(ev);
        expect(ev.defaultPrevented, `${key} ${Object.keys(init)[0]}`).toBe(false);
      }
    }
    expect(first).toHaveFocus();
  });

  it('compact mode sets data-compact and shortens the whole-column control', async () => {
    await render({ compact: true });
    expect(document.querySelector('[data-compact]')).not.toBeNull();
    const pick = screen.getByRole('combobox', { name: 'Set whole column: 8/2' });
    expect(pick.querySelector('option')).toHaveTextContent('…');
  });

  it('is not compact by default', async () => {
    await render();
    expect(document.querySelector('[data-compact]')).toBeNull();
  });
});
