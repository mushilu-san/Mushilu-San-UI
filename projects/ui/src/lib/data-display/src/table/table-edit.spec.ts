import { fireEvent, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderComponent, renderTemplate } from '../../../../core/testing';
import { cellText, filterRows, pageCount } from './table-data';
import { Table, TableCell } from './table';
import type { TableColumn } from './table.types';

const COLS: TableColumn[] = [
  { key: 'name', label: 'Name', editable: true, filterable: true },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    editable: true,
    filterable: true,
    options: [
      { value: 'present', label: 'Here' },
      { value: 'absent', label: 'Away' },
    ],
  },
  { key: 'kit', label: 'Kit', type: 'checkbox', editable: true, filterable: true },
  { key: 'born', label: 'Born', type: 'date', editable: true },
];
const ROWS = [
  { name: 'Dana', status: 'present', kit: true, born: '1995-03-05' },
  { name: 'Moshe', status: 'absent', kit: false, born: '2001-02-03' },
  { name: 'Noa', status: 'present', kit: false, born: '1999-01-01' },
];

describe('table-data helpers', () => {
  it('cellText shows the option label', () => {
    expect(cellText(COLS[1]!, ROWS[0]!)).toBe('Here');
    expect(cellText(COLS[0]!, ROWS[0]!)).toBe('Dana');
  });
  it('filterRows: search across columns, per-column text/select/checkbox filters', () => {
    expect(filterRows(ROWS, COLS, 'away', {})).toEqual([ROWS[1]]);
    expect(filterRows(ROWS, COLS, '', { name: 'NO' })).toEqual([ROWS[2]]);
    expect(filterRows(ROWS, COLS, '', { status: 'present', kit: 'false' })).toEqual([ROWS[2]]);
    expect(filterRows(ROWS, COLS, '', {})).toBe(ROWS);
  });
  it('search matches the displayed checkbox text, not true/false', () => {
    expect(filterRows(ROWS, COLS, 'yes', {})).toEqual([ROWS[0]]);
    expect(filterRows(ROWS, COLS, 'true', {})).toEqual([]);
    expect(filterRows(ROWS, COLS, 'כן', {}, 'כן', 'לא')).toEqual([ROWS[0]]);
  });
  it('pageCount is at least 1', () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(21, 10)).toBe(3);
    expect(pageCount(21, 0)).toBe(1);
  });
});

describe('Table: inline editing', () => {
  it('click opens a text editor, Enter commits and emits cellChange with the previous value', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS }, on: { cellChange } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name: Dana' }));
    const input = screen.getByRole('textbox', { name: 'Edit Name' });
    expect(input).toHaveFocus();
    await userEvent.clear(input);
    await userEvent.type(input, 'Dani{Enter}');
    expect(cellChange).toHaveBeenCalledWith({
      row: ROWS[0],
      key: 'name',
      value: 'Dani',
      previous: 'Dana',
    });
    expect(screen.queryByRole('textbox', { name: 'Edit Name' })).toBeNull();
  });

  it('Escape cancels without emitting; unchanged commit does not emit', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS }, on: { cellChange } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name: Dana' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit Name' }), 'x{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name: Dana' }));
    await userEvent.keyboard('{Enter}');
    expect(cellChange).not.toHaveBeenCalled();
  });

  it('select editor emits the chosen option value and shows labels, not values', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS }, on: { cellChange } });
    await userEvent.click(screen.getAllByRole('button', { name: 'Edit Status: Here' })[0]!);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Edit Status' }), 'absent');
    expect(cellChange).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'status', value: 'absent', previous: 'present' }),
    );
  });

  it('checkbox cells toggle directly and emit a boolean', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS }, on: { cellChange } });
    const boxes = screen.getAllByRole('checkbox', { name: 'Kit' });
    expect(boxes[0]).toBeChecked();
    await userEvent.click(boxes[1]!);
    expect(cellChange).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'kit', value: true, previous: false }),
    );
  });

  it('date cells use a date input', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS }, on: { cellChange } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Born: 1995-03-05' }));
    const input = screen.getByLabelText('Edit Born') as HTMLInputElement;
    expect(input.type).toBe('date');
    fireEvent.input(input, { target: { value: '1995-03-06' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(cellChange).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'born', value: '1995-03-06' }),
    );
  });
});

describe('Table: cell templates', () => {
  it('renders a custom template for a column with the row and value', async () => {
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows"><ng-template muiTableCell="status" let-row let-value="value"><b data-testid="c">{{ row.name }}={{ value }}</b></ng-template></mui-table>`,
      {
        imports: [Table, TableCell],
        componentProperties: {
          cols: [
            { key: 'name', label: 'Name' },
            { key: 'status', label: 'Status' },
          ],
          rows: ROWS,
        },
      },
    );
    expect(screen.getAllByTestId('c').map((e) => e.textContent)).toEqual([
      'Dana=present',
      'Moshe=absent',
      'Noa=present',
    ]);
  });
});

describe('Table: search, filters, chips, paging, bulk bar', () => {
  const inputs = { columns: COLS, rows: ROWS, searchable: true, clientFilter: true };

  it('search filters rows and shows a removable chip', async () => {
    await renderComponent(Table, { inputs });
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search table' }), 'moshe');
    expect(screen.queryByText('Dana')).toBeNull();
    expect(screen.getByRole('button', { name: /Edit Name: Moshe/ })).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: /Remove filter: Search table: moshe/ }),
    );
    expect(screen.getByRole('button', { name: /Edit Name: Dana/ })).toBeInTheDocument();
  });

  it('column filters (text and select) combine; Clear all resets', async () => {
    await renderComponent(Table, { inputs });
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filter by Name' }), 'o');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by Status' }),
      'present',
    );
    expect(screen.getByRole('button', { name: /Edit Name: Noa/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit Name: Moshe/ })).toBeNull();
    expect(screen.getByRole('list', { name: 'Active filters' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.getByRole('button', { name: /Edit Name: Moshe/ })).toBeInTheDocument();
  });

  it('paging: shows page size rows, Next/Previous, status text, and resets to page 1 on filter', async () => {
    await renderComponent(Table, { inputs: { ...inputs, pageSize: 2 } });
    expect(screen.getAllByRole('button', { name: /Edit Name/ })).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 2 · 3 rows');
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getAllByRole('button', { name: /Edit Name/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search table' }), 'dana');
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 1 · 1 rows');
  });

  it('server paging: totalRows drives the page count and rows are not sliced', async () => {
    await renderComponent(Table, {
      inputs: { columns: COLS, rows: ROWS, pageSize: 3, totalRows: 10 },
    });
    expect(screen.getAllByRole('button', { name: /Edit Name/ })).toHaveLength(3);
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 4 · 10 rows');
  });

  it('bulk bar appears for selected rows with projected actions and a clear button', async () => {
    const act = vi.fn();
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" selectable [(selection)]="sel"><button muiTableBulk type="button" (click)="act()">Mark present</button></mui-table>`,
      { imports: [Table], componentProperties: { cols: COLS, rows: ROWS, sel: [], act } },
    );
    expect(screen.queryByRole('region', { name: 'Bulk actions' })).toBeNull();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    const bar = screen.getByRole('region', { name: 'Bulk actions' });
    expect(within(bar).getByText('1 selected')).toBeInTheDocument();
    await userEvent.click(within(bar).getByRole('button', { name: 'Mark present' }));
    expect(act).toHaveBeenCalled();
    await userEvent.click(within(bar).getByRole('button', { name: 'Clear selection' }));
    expect(screen.queryByRole('region', { name: 'Bulk actions' })).toBeNull();
  });

  it('select-all selects the filtered rows only', async () => {
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" selectable searchable clientFilter [(selection)]="sel" />`,
      { imports: [Table], componentProperties: { cols: COLS, rows: ROWS, sel: [] } },
    );
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search table' }), 'noa');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();
  });

  it('labels input translates the built-in text', async () => {
    await renderComponent(Table, {
      inputs: { ...inputs, labels: { search: 'חיפוש', clearAll: 'נקה הכל' } },
    });
    expect(screen.getByRole('searchbox', { name: 'חיפוש' })).toBeInTheDocument();
  });
});

describe('Table: focus after editing', () => {
  it('Enter and Escape return focus to the cell button', async () => {
    await renderComponent(Table, { inputs: { columns: COLS, rows: ROWS } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Name: Dana' }));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Edit Name: Dana' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit Name' }), 'x{Enter}');
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Edit Name: Dana' })).toHaveFocus(),
    );
  });
});

describe('Table: select-all with a filter', () => {
  it('unticking select-all keeps selected rows that are hidden by the filter', async () => {
    const sel = [ROWS[1]!];
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" selectable searchable clientFilter [(selection)]="sel" />`,
      { imports: [Table], componentProperties: { cols: COLS, rows: ROWS, sel } },
    );
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search table' }), 'dana');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('2 selected')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('1 selected')).toBeInTheDocument();
  });
});

describe('combobox cells (free text with suggestions)', () => {
  const CB: TableColumn[] = [
    {
      key: 'channel',
      label: 'Channel',
      type: 'combobox',
      editable: true,
      options: [
        { value: 'phone', label: 'Phone' },
        { value: 'sms', label: 'SMS' },
      ],
    },
  ];
  const CB_ROWS = [{ channel: 'phone' }];

  it('offers the options as suggestions and shows the raw value, not a label', async () => {
    await renderComponent(Table, { inputs: { columns: CB, rows: CB_ROWS } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Channel: phone' }));
    const input = screen.getByRole('combobox', { name: 'Edit Channel' });
    const list = document.getElementById(input.getAttribute('list')!);
    expect(list?.tagName).toBe('DATALIST');
    expect(
      Array.from(list!.querySelectorAll('option')).map((o) => o.getAttribute('value')),
    ).toEqual(['phone', 'sms']);
  });

  it('accepts a value that is not in the list and emits it', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: CB, rows: CB_ROWS }, on: { cellChange } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Channel: phone' }));
    const input = screen.getByRole('combobox', { name: 'Edit Channel' });
    await userEvent.clear(input);
    await userEvent.type(input, 'carrier pigeon{Enter}');
    await vi.waitFor(() =>
      expect(cellChange).toHaveBeenCalledWith(
        expect.objectContaining({ key: 'channel', value: 'carrier pigeon', previous: 'phone' }),
      ),
    );
    expect(cellChange).toHaveBeenCalledTimes(1);
  });

  it('Escape cancels without emitting and returns focus to the cell', async () => {
    const cellChange = vi.fn();
    await renderComponent(Table, { inputs: { columns: CB, rows: CB_ROWS }, on: { cellChange } });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Channel: phone' }));
    await userEvent.type(screen.getByRole('combobox', { name: 'Edit Channel' }), 'x{Escape}');
    expect(cellChange).not.toHaveBeenCalled();
    await vi.waitFor(() =>
      expect(screen.getByRole('button', { name: 'Edit Channel: phone' })).toHaveFocus(),
    );
  });

  it('a column key with spaces or dots still gets a working suggestion list', async () => {
    const odd: TableColumn[] = [{ ...CB[0]!, key: 'contact channel.v2' }];
    await renderComponent(Table, {
      inputs: { columns: odd, rows: [{ 'contact channel.v2': 'sms' }] },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Edit Channel: sms' }));
    const id = screen.getByRole('combobox', { name: 'Edit Channel' }).getAttribute('list')!;
    expect(id).toMatch(/^[\w-]+$/);
    expect(document.getElementById(id)).not.toBeNull();
  });

  it('search and filter treat it as text', () => {
    expect(filterRows(CB_ROWS, CB, 'pho', {})).toEqual(CB_ROWS);
    expect(filterRows(CB_ROWS, CB, '', { channel: 'zzz' })).toEqual([]);
  });
});

describe('Table: review fixes', () => {
  const inputs = { columns: COLS, rows: ROWS };

  it('pager buttons stay focusable at the ends (aria-disabled, not disabled) and ignore clicks', async () => {
    await renderComponent(Table, { inputs: { ...inputs, pageSize: 2 } });
    const prev = screen.getByRole('button', { name: 'Previous page' });
    expect(prev).not.toBeDisabled();
    prev.focus();
    await userEvent.click(prev);
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 2');
    expect(prev).toHaveFocus();
  });

  it('select-all with paging acts on the visible page only', async () => {
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" selectable [pageSize]="2" [(selection)]="sel" />`,
      { imports: [Table], componentProperties: { cols: COLS, rows: ROWS, sel: [] } },
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('2 selected')).toBeInTheDocument(); // 3 rows, page size 2
  });

  it('a select editor left untouched keeps a value that has no matching option', async () => {
    const cellChange = vi.fn();
    const cols: TableColumn[] = [
      {
        key: 'qty',
        label: 'Qty',
        type: 'select',
        editable: true,
        options: [
          { value: '0', label: 'Zero' },
          { value: '1', label: 'One' },
        ],
      },
      {
        key: 'legacy',
        label: 'Legacy',
        type: 'select',
        editable: true,
        options: [{ value: 'a', label: 'A' }],
      },
    ];
    await renderComponent(Table, {
      inputs: { columns: cols, rows: [{ qty: 0, legacy: 'x' }] },
      on: { cellChange },
    });
    await userEvent.click(screen.getByRole('button', { name: /Edit Qty/ }));
    expect(screen.getByRole('combobox', { name: 'Edit Qty' })).toHaveValue('0');
    await userEvent.tab();
    await userEvent.click(screen.getByRole('button', { name: /Edit Legacy/ }));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByRole('button', { name: /Edit Legacy/ }));
    await userEvent.tab();
    expect(cellChange).not.toHaveBeenCalled();
  });

  it('a column filter keeps filtering when its column is hidden from the column menu', async () => {
    await renderTemplate(
      `<mui-table [columns]="cols" [rows]="rows" clientFilter [filters]="{ status: 'absent' }" />`,
      {
        imports: [Table],
        componentProperties: {
          cols: COLS.map((c) => (c.key === 'status' ? { ...c, hidden: true } : c)),
          rows: ROWS,
        },
      },
    );
    expect(screen.getAllByRole('button', { name: /Edit Name/ })).toHaveLength(1);
  });

  it('page follows the shown page when rows shrink (two-way binding stays honest)', async () => {
    const many = Array.from({ length: 6 }, (_, i) => ({
      name: `N${i}`,
      status: 'present',
      kit: false,
      born: '2000-01-01',
    }));
    const view = await renderComponent(Table, {
      inputs: { columns: COLS, rows: many, pageSize: 2, page: 3 },
    });
    view.fixture.componentRef.setInput('rows', many.slice(0, 2));
    view.fixture.detectChanges();
    const table = view.fixture.componentInstance as Table;
    await vi.waitFor(() => expect(table.page()).toBe(1));
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 1');
  });

  it('a column key with quotes still restores focus after an edit', async () => {
    const cols: TableColumn[] = [{ key: 'a"b', label: 'Odd', editable: true }];
    await renderComponent(Table, { inputs: { columns: cols, rows: [{ 'a"b': 'v' }] } });
    await userEvent.click(screen.getByRole('button', { name: /Edit Odd/ }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit Odd' }), 'x{Enter}');
    await vi.waitFor(() => expect(screen.getByRole('button', { name: /Edit Odd/ })).toHaveFocus());
  });
});
