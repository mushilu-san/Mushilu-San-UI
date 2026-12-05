import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import type { SortDirection, SortState, TableColumn } from './table.types';

let tableUid = 0;

type Row = Readonly<Record<string, unknown>>;

/** Rows rendered above and below the viewport when virtual scrolling. */
const OVERSCAN = 4;

/**
 * Template for an expandable row's detail area:
 * `<ng-template muiTableDetail let-row>…</ng-template>` inside `mui-table`.
 */
@Directive({ selector: 'ng-template[muiTableDetail]', standalone: true })
export class TableDetail {
  readonly template = inject<TemplateRef<{ $implicit: Row }>>(TemplateRef);
}

@Component({
  selector: 'mui-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './table.html',
  styleUrl: './table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.part]': '"root"',
    '[attr.role]': '"region"',
    '[attr.tabindex]': '"0"',
    // Prefer aria-labelledby (visible caption) when present; fall back to label.
    '[attr.aria-labelledby]': 'caption() ? captionId : null',
    '[attr.aria-label]': 'caption() ? null : "Data table"',
  },
})
export class Table {
  /** Column definitions. */
  columns = input.required<TableColumn[]>();
  /** Row data — each row is a plain record keyed by column key. */
  rows = input.required<readonly Record<string, unknown>[]>();
  /** Visible caption; also provides the region's accessible name. */
  caption = input<string>();
  /** Pin the header row when the table scrolls. */
  stickyHeader = input(false, { transform: booleanAttribute });

  /** Adds a checkbox column with a select-all header. */
  selectable = input(false, { transform: booleanAttribute });
  /** Selected row objects. Two-way bindable with `[(selection)]`. */
  selection = model<readonly Row[]>([]);
  /** Sorts rows in the browser. Leave off to sort yourself on `sortChange`. */
  clientSort = input(false, { transform: booleanAttribute });
  /** Shows a loading row instead of data. */
  loading = input(false, { transform: booleanAttribute });
  /** Text shown when there are no rows. */
  emptyMessage = input('No data');
  /** Adds a menu for showing and hiding columns. */
  columnToggle = input(false, { transform: booleanAttribute });
  /** Keys of hidden columns. Two-way bindable with `[(hiddenColumns)]`. */
  hiddenColumns = model<readonly string[]>([]);
  /**
   * Row height in px. Above 0, only visible rows are rendered; every row must have this height.
   * Do not combine with expandable rows.
   */
  virtualRowHeight = input(0, { transform: numberAttribute });
  /** Height in px of the scrolling area when `virtualRowHeight` is set. */
  viewportHeight = input(400, { transform: numberAttribute });

  /** Emitted whenever the user clicks a sortable column header. */
  readonly sortChange = output<SortState>();

  protected readonly captionId = `mui-table-caption-${tableUid++}`;
  protected readonly sortState = signal<SortState>({ key: '', direction: null });

  protected sort(col: TableColumn): void {
    if (!col.sortable) return;
    const curr = this.sortState();
    let direction: SortDirection;
    if (curr.key === col.key) {
      direction = curr.direction === 'asc' ? 'desc' : curr.direction === 'desc' ? null : 'asc';
    } else {
      direction = 'asc';
    }
    const next: SortState = { key: col.key, direction };
    this.sortState.set(next);
    this.sortChange.emit(next);
  }

  protected ariaSortAttr(key: string): string | null {
    const s = this.sortState();
    if (s.key !== key || s.direction === null) return null;
    return s.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected readonly detail = contentChild(TableDetail);
  private readonly expanded = signal<ReadonlySet<Row>>(new Set());
  private readonly scrollTop = signal(0);

  protected readonly hiddenSet = computed(() => new Set(this.hiddenColumns()));

  protected readonly visibleColumns = computed(() =>
    this.columns().filter((c) => !this.hiddenSet().has(c.key)),
  );

  protected readonly columnCount = computed(
    () => this.visibleColumns().length + (this.selectable() ? 1 : 0) + (this.detail() ? 1 : 0),
  );

  protected readonly sortedRows = computed<readonly Row[]>(() => {
    const rows = this.rows();
    const { key, direction } = this.sortState();
    if (!this.clientSort() || !direction) return rows;
    const sign = direction === 'asc' ? 1 : -1;
    const collator = new Intl.Collator(undefined, { numeric: true });
    // Read each cell once (not once per comparison), then sort the keys.
    const keyed = rows.map((row) => {
      const value = row[key];
      return { row, value, text: typeof value === 'number' ? '' : String(value ?? '') };
    });
    keyed.sort((a, b) => {
      if (typeof a.value === 'number' && typeof b.value === 'number') {
        return sign * (a.value - b.value);
      }
      const x = typeof a.value === 'number' ? String(a.value) : a.text;
      const y = typeof b.value === 'number' ? String(b.value) : b.text;
      return sign * collator.compare(x, y);
    });
    return keyed.map((k) => k.row);
  });

  protected readonly window = computed(
    () => {
      const total = this.sortedRows().length;
      const height = this.virtualRowHeight();
      if (height <= 0) return { start: 0, end: total, before: 0, after: 0 };
      const first = Math.floor(this.scrollTop() / height);
      const start = Math.max(0, Math.min(first, total - 1) - OVERSCAN);
      const end = Math.min(total, first + Math.ceil(this.viewportHeight() / height) + OVERSCAN);
      return { start, end, before: start * height, after: (total - end) * height };
    },
    {
      // Scrolling inside the same rows must not re-slice and re-diff the rendered rows.
      equal: (a, b) =>
        a.start === b.start && a.end === b.end && a.before === b.before && a.after === b.after,
    },
  );

  protected readonly renderedRows = computed(() =>
    this.sortedRows().slice(this.window().start, this.window().end),
  );

  private readonly selectedSet = computed(() => new Set(this.selection()));
  protected readonly allSelected = computed(
    () => this.rows().length > 0 && this.rows().every((r) => this.selectedSet().has(r)),
  );
  protected readonly someSelected = computed(
    () => !this.allSelected() && this.rows().some((r) => this.selectedSet().has(r)),
  );

  protected isSelected(row: Row): boolean {
    return this.selectedSet().has(row);
  }

  protected toggleRow(row: Row): void {
    this.selection.set(
      this.isSelected(row) ? this.selection().filter((r) => r !== row) : [...this.selection(), row],
    );
  }

  protected toggleAll(): void {
    this.selection.set(this.allSelected() ? [] : [...this.rows()]);
  }

  protected isExpanded(row: Row): boolean {
    return this.expanded().has(row);
  }

  protected toggleExpanded(row: Row): void {
    const next = new Set(this.expanded());
    if (!next.delete(row)) next.add(row);
    this.expanded.set(next);
  }

  protected isLastColumn(key: string): boolean {
    const visible = this.visibleColumns();
    return visible.length === 1 && visible[0]?.key === key;
  }

  protected toggleColumn(key: string): void {
    if (this.isLastColumn(key)) return;
    const hidden = this.hiddenColumns();
    this.hiddenColumns.set(
      this.hiddenSet().has(key) ? hidden.filter((k) => k !== key) : [...hidden, key],
    );
  }

  protected onScroll(event: Event): void {
    const height = this.virtualRowHeight();
    if (height <= 0) return;
    // Snap to whole rows: the signal then only changes when a new row scrolls in.
    this.scrollTop.set(
      Math.floor((event.currentTarget as HTMLElement).scrollTop / height) * height,
    );
  }

  protected cellValue(row: Readonly<Record<string, unknown>>, key: string): string {
    return String(row[key] ?? '');
  }
}
