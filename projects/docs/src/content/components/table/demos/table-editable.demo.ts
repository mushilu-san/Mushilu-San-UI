import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Table } from '@mushilu-san/ui/data-display';
import type { TableCellChange, TableColumn } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-table-editable-demo',
  imports: [Table],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-table
    caption="Members"
    searchable
    clientFilter
    clientSort
    selectable
    [pageSize]="3"
    [columns]="columns"
    [rows]="rows()"
    (cellChange)="edit($event)"
  >
    <button muiTableBulk type="button" (click)="rows.set([])">Remove all</button>
  </mui-table>`,
})
export class TableEditableDemo {
  protected readonly columns: TableColumn[] = [
    { key: 'name', label: 'Name', editable: true, filterable: true, sortable: true },
    {
      key: 'plan',
      label: 'Plan',
      type: 'select',
      editable: true,
      filterable: true,
      options: [
        { value: 'free', label: 'Free' },
        { value: 'pro', label: 'Pro' },
      ],
    },
    { key: 'paid', label: 'Paid', type: 'checkbox', editable: true },
  ];
  protected readonly rows = signal<Record<string, unknown>[]>([
    { name: 'Dana Levi', plan: 'pro', paid: true },
    { name: 'Noa Cohen', plan: 'free', paid: false },
    { name: 'Amir Katz', plan: 'pro', paid: false },
    { name: 'Lior Ben', plan: 'free', paid: true },
  ]);

  /** The table never edits `rows`: apply the change and pass new rows back. */
  protected edit(e: TableCellChange): void {
    this.rows.update((rs) => rs.map((r) => (r === e.row ? { ...r, [e.key]: e.value } : r)));
  }
}
