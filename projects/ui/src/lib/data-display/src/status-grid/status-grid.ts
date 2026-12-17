import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  DEFAULT_STATUS_GRID_LABELS,
  type StatusGridCellChange,
  type StatusGridCells,
  type StatusGridColumnSet,
  type StatusGridColumn,
  type StatusGridLabels,
  type StatusGridRow,
  type StatusGridStatus,
} from './status-grid.types';

let gridUid = 0;

/**
 * Rows × columns matrix of colour-coded statuses.
 * Click or Space/Enter cycles a cell (Shift goes back); number keys pick a status; arrow keys move.
 * The grid never changes `cells`: handle `cellChange` and `columnSet` and pass the new data back.
 */
@Component({
  selector: 'mui-status-grid',
  standalone: true,
  templateUrl: './status-grid.html',
  styleUrl: './status-grid.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"', '[attr.data-compact]': 'compact() || null' },
})
export class StatusGrid {
  /** One row per person. */
  rows = input.required<readonly StatusGridRow[]>();
  /** One column per entry (a date, a task, …). */
  columns = input.required<readonly StatusGridColumn[]>();
  /** Allowed statuses, in cycle order. */
  statuses = input.required<readonly StatusGridStatus[]>();
  /** Current values: `cells[rowId][dateKey]`. */
  cells = input<StatusGridCells>({});
  /** Accessible name of the grid. */
  caption = input('Status grid');
  /** Shows per-row and per-column status counts. Default on. */
  showCounts = input(true, { transform: booleanAttribute });
  /** Disables editing (cells become read-only text). */
  readonly = input(false, { transform: booleanAttribute });
  /**
   * Compact layout for narrow containers: tighter headers and totals, and one icon-sized
   * whole-column control per column. Cells keep the full touch-target size.
   */
  compact = input(false, { transform: booleanAttribute });
  /** Text overrides (translation). */
  labels = input<Partial<StatusGridLabels>>({});

  /** Emitted when the user changes one cell. */
  readonly cellChange = output<StatusGridCellChange>();
  /** Emitted when the user sets a whole column to one status. */
  readonly columnSet = output<StatusGridColumnSet>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly uid = `mui-sg-${gridUid++}`;
  protected readonly t = computed<StatusGridLabels>(() => ({
    ...DEFAULT_STATUS_GRID_LABELS,
    ...this.labels(),
  }));

  private readonly byValue = computed(() => new Map(this.statuses().map((s) => [s.value, s])));

  protected status(rowId: string, column: string): StatusGridStatus | null {
    const v = this.cells()[rowId]?.[column];
    return (v === undefined ? null : this.byValue().get(v)) ?? null;
  }

  protected symbol(s: StatusGridStatus | null): string {
    return s ? (s.symbol ?? s.label.slice(0, 1)) : '·';
  }

  protected cellLabel(row: StatusGridRow, col: StatusGridColumn): string {
    return `${row.label}, ${col.label}: ${this.status(row.id, col.key)?.label ?? this.t().notSet}`;
  }

  /** Counts per row and per column, by status value. */
  protected readonly counts = computed(() => {
    const perRow = new Map<string, Map<string, number>>();
    const perColumn = new Map<string, Map<string, number>>();
    const bump = (m: Map<string, Map<string, number>>, k: string, v: string) => {
      const inner = m.get(k) ?? new Map<string, number>();
      inner.set(v, (inner.get(v) ?? 0) + 1);
      m.set(k, inner);
    };
    const known = this.byValue();
    for (const row of this.rows()) {
      for (const d of this.columns()) {
        const v = this.cells()[row.id]?.[d.key];
        if (v === undefined || !known.has(v)) continue;
        bump(perRow, row.id, v);
        bump(perColumn, d.key, v);
      }
    }
    return { perRow, perColumn };
  });

  protected rowCount(rowId: string, status: string): number {
    return this.counts().perRow.get(rowId)?.get(status) ?? 0;
  }

  protected columnCount(column: string, status: string): number {
    return this.counts().perColumn.get(column)?.get(status) ?? 0;
  }

  // ---------- editing ----------
  private set(rowId: string, column: string, value: string): void {
    const previous = this.cells()[rowId]?.[column] ?? null;
    if (previous === value) return;
    this.cellChange.emit({ rowId, column, value, previous });
  }

  protected cycle(row: StatusGridRow, col: StatusGridColumn, step: 1 | -1): void {
    const list = this.statuses();
    if (this.readonly() || list.length === 0) return;
    const cur = this.cells()[row.id]?.[col.key];
    const i = list.findIndex((s) => s.value === cur);
    const next =
      i < 0 ? (step === 1 ? 0 : list.length - 1) : (i + step + list.length) % list.length;
    const target = list[next];
    if (target) this.set(row.id, col.key, target.value);
  }

  protected onCellClick(event: MouseEvent, row: StatusGridRow, col: StatusGridColumn): void {
    this.cycle(row, col, event.shiftKey ? -1 : 1);
  }

  protected onColumnPick(event: Event, col: StatusGridColumn): void {
    const el = event.currentTarget as HTMLSelectElement;
    const value = el.value;
    el.value = '';
    if (value) this.columnSet.emit({ column: col.key, value });
  }

  // ---------- keyboard ----------
  protected onKey(
    event: KeyboardEvent,
    ri: number,
    ci: number,
    row: StatusGridRow,
    col: StatusGridColumn,
  ): void {
    // Leave browser and OS shortcuts alone (Alt+Left = back, Ctrl+Home, Cmd+arrows...).
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = getComputedStyle(this.el.nativeElement).direction === 'rtl';
    const horizontal = (forward: boolean) => (forward ? (rtl ? -1 : 1) : rtl ? 1 : -1);
    let dr = 0;
    let dc = 0;
    switch (event.key) {
      case 'ArrowRight':
        dc = horizontal(true);
        break;
      case 'ArrowLeft':
        dc = horizontal(false);
        break;
      case 'ArrowDown':
        dr = 1;
        break;
      case 'ArrowUp':
        dr = -1;
        break;
      case 'Home':
        dc = -ci;
        break;
      case 'End':
        dc = this.columns().length - 1 - ci;
        break;
      default: {
        if (
          /^[1-9]$/.test(event.key) &&
          !this.readonly() &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          const s = this.statuses()[Number(event.key) - 1];
          if (s) {
            event.preventDefault();
            this.set(row.id, col.key, s.value);
          }
        }
        return;
      }
    }
    event.preventDefault();
    const nr = Math.min(Math.max(ri + dr, 0), this.rows().length - 1);
    const nc = Math.min(Math.max(ci + dc, 0), this.columns().length - 1);
    this.el.nativeElement.querySelector<HTMLElement>(`[data-cell="${nr}:${nc}"]`)?.focus();
  }

  /** Roving tabindex: only the last focused cell (first one initially) is a tab stop. */
  protected readonly active = signal('0:0');

  protected tab(ri: number, ci: number): 0 | -1 {
    const [ar = 0, ac = 0] = this.active().split(':').map(Number);
    const r = Math.min(ar, Math.max(this.rows().length - 1, 0));
    const c = Math.min(ac, Math.max(this.columns().length - 1, 0));
    return ri === r && ci === c ? 0 : -1;
  }
}
