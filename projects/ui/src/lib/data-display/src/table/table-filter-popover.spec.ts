import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { Table } from './table';
import type { TableColumn } from './table.types';

const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Name', width: '10rem' },
  { key: 'rank', label: 'Rank', filterable: true },
  {
    key: 'type',
    label: 'Type',
    type: 'select',
    filterable: true,
    options: [
      { value: 'a', label: 'Alpha' },
      { value: 'b', label: 'Beta' },
    ],
  },
  { key: 'ok', label: 'OK', type: 'checkbox', align: 'center' },
];
const ROWS = [
  { name: 'Dana', rank: 'sgt', type: 'a', ok: true },
  { name: 'Moshe', rank: 'cpl', type: 'b', ok: false },
  { name: 'Avi', rank: 'sgt', type: 'b', ok: false },
];
const rowNames = () =>
  Array.from(document.querySelectorAll('tbody tr')).map((r) =>
    r.querySelector('td')?.textContent?.trim(),
  );

describe('Table filterMode="popover"', () => {
  const inputs = {
    columns: COLUMNS,
    rows: ROWS,
    clientFilter: true,
    filterMode: 'popover' as const,
  };

  it('has no filter row; a filter button opens a panel with one control per filterable column', async () => {
    await renderComponent(Table, { inputs });
    expect(document.querySelector('.mui-table__filter-row')).toBeNull();
    const btn = screen.getByRole('button', { name: 'Filters' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('group', { name: 'Filters' });
    expect(panel.querySelectorAll('.mui-table__filter')).toHaveLength(2);
  });

  it('filters rows, shows the active count and chips, and clear all resets', async () => {
    await renderComponent(Table, { inputs });
    await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    await userEvent.selectOptions(screen.getByLabelText('Filter by Type'), 'b');
    await userEvent.type(screen.getByLabelText('Filter by Rank'), 'sgt');
    expect(rowNames()).toEqual(['Avi']);
    expect(screen.getByRole('button', { name: 'Filters (2)' })).toBeInTheDocument();
    expect(screen.getByText('Type: Beta')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Clear all' })[0]!);
    expect(rowNames()).toEqual(['Dana', 'Moshe', 'Avi']);
    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
  });

  it('Escape closes the panel and returns focus to the button; an outside click closes it too', async () => {
    await renderComponent(Table, { inputs });
    const btn = screen.getByRole('button', { name: 'Filters' });
    await userEvent.click(btn);
    await userEvent.click(screen.getByLabelText('Filter by Rank'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: 'Filters' })).toBeNull();
    expect(btn).toHaveFocus();
    await userEvent.click(btn);
    await userEvent.click(document.body);
    expect(screen.queryByRole('group', { name: 'Filters' })).toBeNull();
  });

  it('no button when no column is filterable; default mode keeps the filter row', async () => {
    await renderComponent(Table, {
      inputs: { ...inputs, columns: COLUMNS.map((c) => ({ ...c, filterable: false })) },
    });
    expect(screen.queryByRole('button', { name: 'Filters' })).toBeNull();
  });

  it('row mode (default) still renders the filter row and no filter button', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS, clientFilter: true } });
    expect(document.querySelector('.mui-table__filter-row')).not.toBeNull();
    expect(screen.queryByRole('button', { name: 'Filters' })).toBeNull();
  });
});

describe('Table searchColumns, width and align', () => {
  it('search only looks at the listed columns, even if others are shown', async () => {
    await renderComponent(Table, {
      inputs: {
        columns: COLUMNS,
        rows: ROWS,
        clientFilter: true,
        searchable: true,
        searchColumns: ['name'],
      },
    });
    await userEvent.type(screen.getByLabelText('Search table'), 'sgt');
    expect(rowNames()).toEqual(['No data']);
    await userEvent.clear(screen.getByLabelText('Search table'));
    await userEvent.type(screen.getByLabelText('Search table'), 'dan');
    expect(rowNames()).toEqual(['Dana']);
  });

  it('applies column width and centre alignment', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    expect(screen.getByRole('columnheader', { name: 'Name' }).style.width).toBe('10rem');
    expect(screen.getByRole('columnheader', { name: 'OK' })).toHaveClass('mui-table__th--center');
    expect(document.querySelector('td.mui-table__td--center')).not.toBeNull();
  });
});
