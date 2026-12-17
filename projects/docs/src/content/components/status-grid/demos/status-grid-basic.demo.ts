import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { StatusGrid } from '@mushilu-san/ui/data-display';
import type { StatusGridCellChange, StatusGridColumnSet } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-status-grid-basic-demo',
  imports: [StatusGrid],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-status-grid
    caption="Availability"
    [rows]="rows"
    [columns]="columns"
    [statuses]="statuses"
    [cells]="cells()"
    (cellChange)="set($event)"
    (columnSet)="setColumn($event)"
  />`,
})
export class StatusGridBasicDemo {
  protected readonly rows = [
    { id: 'a', label: 'Dana Levi' },
    { id: 'b', label: 'Noa Cohen' },
  ];
  protected readonly columns = [
    { key: 'mon', label: 'Mon' },
    { key: 'tue', label: 'Tue' },
    { key: 'wed', label: 'Wed' },
  ];
  protected readonly statuses = [
    { value: 'yes', label: 'Yes', color: 'success' as const, symbol: '✓' },
    { value: 'no', label: 'No', color: 'danger' as const, symbol: '✗' },
    { value: 'maybe', label: 'Maybe', color: 'warning' as const, symbol: '?' },
  ];
  protected readonly cells = signal<Record<string, Record<string, string>>>({ a: { mon: 'yes' } });

  protected set(e: StatusGridCellChange): void {
    this.cells.update((c) => ({ ...c, [e.rowId]: { ...c[e.rowId], [e.column]: e.value } }));
  }

  protected setColumn(e: StatusGridColumnSet): void {
    this.cells.update((c) =>
      Object.fromEntries(this.rows.map((r) => [r.id, { ...c[r.id], [e.column]: e.value }])),
    );
  }
}
