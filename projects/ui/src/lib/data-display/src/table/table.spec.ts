import { signal } from '@angular/core';
import { fireEvent, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderComponent, renderTemplate } from '../../../../core/testing';
import { MUSHILU_UI_CONFIG } from '@mushilu-san/ui';
import { Table, TableDetail, TableRowActions } from './table';
import type { TableColumn } from './table.types';

const COLUMNS: TableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
];

const ROWS = [
  { name: 'Alice', age: 30, role: 'Admin' },
  { name: 'Bob', age: 25, role: 'User' },
];

describe('Table', () => {
  it('renders column headers', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    // sortable headers render a button — query parent th
    expect(document.querySelector('th[scope="col"]:nth-of-type(2)')).toBeInTheDocument();
  });

  it('renders all row cells', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('renders caption when provided', async () => {
    await renderComponent(Table, {
      inputs: { columns: COLUMNS, rows: ROWS, caption: 'Team members' },
    });
    expect(screen.getByText('Team members')).toBeInTheDocument();
  });

  it('uses aria-labelledby=captionId when caption is set', async () => {
    await renderTemplate('<mui-table [columns]="cols" [rows]="rows" caption="Users"></mui-table>', {
      imports: [Table],
      componentProperties: { cols: COLUMNS, rows: ROWS },
    });
    const host = document.querySelector('mui-table')!;
    const caption = document.querySelector('caption')!;
    expect(host.getAttribute('aria-labelledby')).toBe(caption.id);
    expect(host).not.toHaveAttribute('aria-label');
  });

  it('uses aria-label="Data table" when no caption', async () => {
    await renderTemplate('<mui-table [columns]="cols" [rows]="rows"></mui-table>', {
      imports: [Table],
      componentProperties: { cols: COLUMNS, rows: ROWS },
    });
    expect(document.querySelector('mui-table')).toHaveAttribute('aria-label', 'Data table');
  });

  it('sortable columns have sort buttons', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    expect(screen.getAllByRole('button')).toHaveLength(2); // Age + Role
  });

  it('non-sortable column has no button', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    const nameTh = document.querySelector('th[scope="col"]:nth-of-type(1)')!;
    expect(nameTh.querySelector('button')).toBeNull();
  });

  it('first click sets aria-sort=ascending', async () => {
    await renderComponent(Table, { inputs: { columns: COLUMNS, rows: ROWS } });
    const ageBtn = screen.getByRole('button', { name: /Age/ });
    await userEvent.click(ageBtn);
    expect(ageBtn.closest('th')).toHaveAttribute('aria-sort', 'ascending');
  });

  it('sort button cycles asc → desc → none', async () => {
    const handler = vi.fn();
    await renderTemplate(
      '<mui-table [columns]="cols" [rows]="rows" (sortChange)="h($event)"></mui-table>',
      { imports: [Table], componentProperties: { cols: COLUMNS, rows: ROWS, h: handler } },
    );
    const btn = screen.getByRole('button', { name: /Age/ });

    await userEvent.click(btn);
    expect(handler).toHaveBeenCalledWith({ key: 'age', direction: 'asc' });
    expect(btn.closest('th')).toHaveAttribute('aria-sort', 'ascending');

    await userEvent.click(btn);
    expect(handler).toHaveBeenCalledWith({ key: 'age', direction: 'desc' });
    expect(btn.closest('th')).toHaveAttribute('aria-sort', 'descending');

    await userEvent.click(btn);
    expect(handler).toHaveBeenCalledWith({ key: 'age', direction: null });
    expect(btn.closest('th')).not.toHaveAttribute('aria-sort');
  });

  it('switching sort column resets direction to asc', async () => {
    const handler = vi.fn();
    await renderTemplate(
      '<mui-table [columns]="cols" [rows]="rows" (sortChange)="h($event)"></mui-table>',
      { imports: [Table], componentProperties: { cols: COLUMNS, rows: ROWS, h: handler } },
    );
    await userEvent.click(screen.getByRole('button', { name: /Age/ }));
    await userEvent.click(screen.getByRole('button', { name: /Role/ }));
    expect(handler).toHaveBeenLastCalledWith({ key: 'role', direction: 'asc' });
    expect(screen.getByRole('button', { name: /Age/ }).closest('th')).not.toHaveAttribute(
      'aria-sort',
    );
  });

  it('host has role=region and tabindex=0', async () => {
    await renderTemplate('<mui-table [columns]="cols" [rows]="rows"></mui-table>', {
      imports: [Table],
      componentProperties: { cols: COLUMNS, rows: ROWS },
    });
    const host = document.querySelector('mui-table')!;
    expect(host).toHaveAttribute('role', 'region');
    expect(host).toHaveAttribute('tabindex', '0');
  });
});

describe('Table features', () => {
  const render = (attrs: string, extra: Record<string, unknown> = {}, content = '') =>
    renderTemplate(`<mui-table [columns]="cols" [rows]="rows" ${attrs}>${content}</mui-table>`, {
      imports: [Table, TableDetail, TableRowActions],
      componentProperties: { cols: COLUMNS, rows: ROWS, ...extra },
    });
  const firstCells = () =>
    Array.from(document.querySelectorAll('[part="tr"]')).map((tr) =>
      tr.querySelector('[part="td"]')?.textContent?.trim(),
    );

  it('selects rows and shows an indeterminate select-all', async () => {
    const h = vi.fn();
    await render('selectable (selectionChange)="h($event)"', { h });
    const all = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select all rows' });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(h).toHaveBeenLastCalledWith([ROWS[0]]);
    expect(all.indeterminate).toBe(true);
    await userEvent.click(all);
    expect(h).toHaveBeenLastCalledWith(ROWS);
    expect(all.indeterminate).toBe(false);
    await userEvent.click(all);
    expect(h).toHaveBeenLastCalledWith([]);
  });

  it('expands a row and sets aria-expanded', async () => {
    await render('', {}, '<ng-template muiTableDetail let-row>Detail {{ row.name }}</ng-template>');
    const btn = screen.getByRole('button', { name: 'Toggle details, row 1' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Detail Alice')).toBeInTheDocument();
    await userEvent.click(btn);
    expect(screen.queryByText('Detail Alice')).toBeNull();
  });

  it('H-P-bfbe34: rowKey keeps a row expanded after rows are replaced with fresh objects', async () => {
    const rows = signal([
      { id: 1, name: 'Alice', age: 30, role: 'Admin' },
      { id: 2, name: 'Bob', age: 25, role: 'User' },
    ]);
    const { detectChanges } = await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows()" rowKey="id">
         <ng-template muiTableDetail let-row>Detail {{ row.name }}</ng-template>
       </mui-table>`,
      { imports: [Table, TableDetail], componentProperties: { cols: COLUMNS, rows } },
    );
    await userEvent.click(screen.getByRole('button', { name: 'Toggle details, row 1' }));
    expect(screen.getByText('Detail Alice')).toBeInTheDocument();
    rows.set(rows().map((r) => ({ ...r }))); // server refresh: same ids, new objects
    detectChanges();
    expect(screen.getByText('Detail Alice')).toBeInTheDocument();
  });

  it('H-P-bfbe34: search uses the cached index and matches case-insensitively', async () => {
    await render('searchable clientFilter');
    const box = screen.getByRole('searchbox');
    await userEvent.type(box, 'bOB');
    expect(firstCells()).toEqual(['Bob']);
  });

  it('renders a row-actions template in a trailing column with the row as context', async () => {
    const remove = vi.fn();
    await render(
      '',
      { remove },
      '<ng-template muiTableRowActions let-row let-i="index"><button type="button" (click)="remove(row.name, i)">Remove {{ row.name }}</button></ng-template>',
    );
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove Bob' }));
    expect(remove).toHaveBeenCalledWith('Bob', 1);
  });

  it('shows an add-row button in the toolbar that emits rowAdd', async () => {
    const add = vi.fn();
    await render('addable (rowAdd)="add()"', { add });
    await userEvent.click(screen.getByRole('button', { name: 'Add row' }));
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('has no add-row button unless addable', async () => {
    await render('');
    expect(screen.queryByRole('button', { name: 'Add row' })).toBeNull();
  });

  it('hides columns from the menu and keeps the last one', async () => {
    await render('columnToggle');
    await userEvent.click(screen.getByText('Columns'));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Age' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Role' }));
    expect(screen.queryByText('Admin')).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Name' })).toBeDisabled();
  });

  it('sorts numbers in the browser with clientSort', async () => {
    await render('clientSort');
    await userEvent.click(screen.getByRole('button', { name: /Age/ }));
    expect(firstCells()).toEqual(['Bob', 'Alice']);
  });

  it('leaves order alone without clientSort', async () => {
    await render('');
    await userEvent.click(screen.getByRole('button', { name: /Age/ }));
    expect(firstCells()).toEqual(['Alice', 'Bob']);
  });

  it('shows empty and loading states', async () => {
    const loading = signal(false);
    const { fixture } = await render('[loading]="loading()" emptyMessage="Nothing"', {
      rows: [],
      loading,
    });
    expect(screen.getByText('Nothing')).toBeInTheDocument();
    loading.set(true);
    fixture.detectChanges();
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
  });

  it('renders only a window of rows when virtual', async () => {
    const rows = Array.from({ length: 500 }, (_, i) => ({ name: `n${i}`, age: i, role: 'r' }));
    const { fixture } = await render('virtualRowHeight="40" viewportHeight="200"', { rows });
    expect(firstCells().length).toBeLessThan(20);
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '501');
    const scroll = document.querySelector('[part="scroll"]')!;
    scroll.scrollTop = 4000;
    fireEvent.scroll(scroll);
    fixture.detectChanges();
    expect(firstCells()).toContain('n100');
    expect(firstCells()).not.toContain('n0');
  });

  describe('default labels from provideMushiluUi()', () => {
    const tpl = '<mui-table [columns]="columns" [rows]="rows" searchable [labels]="labels" />';

    it('uses the configured table labels instead of English', async () => {
      await renderTemplate(tpl, {
        imports: [Table],
        componentProperties: { columns: COLUMNS, rows: ROWS, labels: {} },
        providers: [
          {
            provide: MUSHILU_UI_CONFIG,
            useValue: { labels: { table: { searchPlaceholder: 'חיפוש…' } } },
          },
        ],
      });
      expect(screen.getByPlaceholderText('חיפוש…')).toBeInTheDocument();
    });

    it('lets the labels input override the configured default', async () => {
      await renderTemplate(tpl, {
        imports: [Table],
        componentProperties: {
          columns: COLUMNS,
          rows: ROWS,
          labels: { searchPlaceholder: 'Find' },
        },
        providers: [
          {
            provide: MUSHILU_UI_CONFIG,
            useValue: { labels: { table: { searchPlaceholder: 'חיפוש…' } } },
          },
        ],
      });
      expect(screen.getByPlaceholderText('Find')).toBeInTheDocument();
    });

    it('keeps English without config', async () => {
      await renderTemplate(tpl, {
        imports: [Table],
        componentProperties: { columns: COLUMNS, rows: ROWS, labels: {} },
      });
      expect(screen.getByPlaceholderText('Search…')).toBeInTheDocument();
    });
  });
});

describe('Table virtual scroll with detail rows (H-P-bfbe34)', () => {
  it('keeps spacer + row heights consistent when a row is expanded', async () => {
    const rows = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Row ${i}` }));
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" rowKey="id" [virtualRowHeight]="40" [viewportHeight]="400" [virtualDetailHeight]="160">
         <ng-template muiTableDetail let-row>Detail {{ row.name }}</ng-template>
       </mui-table>`,
      {
        imports: [Table, TableDetail],
        componentProperties: { cols: [{ key: 'name', label: 'Name' }], rows },
      },
    );
    await userEvent.click(screen.getByRole('button', { name: 'Toggle details, row 1' }));
    expect(screen.getByText('Detail Row 0')).toBeInTheDocument();
    const spacers = Array.from(
      document.querySelectorAll<HTMLElement>('tr[aria-hidden="true"]'),
    ).map((tr) => parseFloat(tr.style.height || '0'));
    const rendered = document.querySelectorAll('[part="tr"]').length;
    expect(rendered).toBeLessThan(40);
    const total = spacers.reduce((a, b) => a + b, 0) + rendered * 40 + 160;
    expect(total).toBe(1000 * 40 + 160);
  });
});
