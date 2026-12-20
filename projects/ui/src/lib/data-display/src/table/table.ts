import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  contentChildren,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MUSHILU_UI_CONFIG, injectLabels } from '@mushilu-san/ui';
import { NgTemplateOutlet } from '@angular/common';
import { buildSearchIndex, cellText, filterRows, pageCount } from './table-data';
import {
  DEFAULT_TABLE_LABELS,
  type SortDirection,
  type SortState,
  type TableCellChange,
  type TableColumn,
  type TableFilters,
  type TableLabels,
} from './table.types';

let tableUid = 0;

type Row = Readonly<Record<string, unknown>>;

/** Shared collator: constructing one per sort is slow with large tables. */
const COLLATOR = new Intl.Collator(undefined, { numeric: true });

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

/**
 * Custom cell content for one column:
 * `<ng-template muiTableCell="status" let-row let-value="value">…</ng-template>` inside `mui-table`.
 */
@Directive({ selector: 'ng-template[muiTableCell]', standalone: true })
export class TableCell {
  /** Key of the column this template renders. */
  readonly key = input.required<string>({ alias: 'muiTableCell' });
  readonly template = inject<TemplateRef<{ $implicit: Row; value: unknown }>>(TemplateRef);
}

/**
 * Row actions (edit, remove, …) shown in a trailing column:
 * `<ng-template muiTableRowActions let-row let-index="index">…</ng-template>` inside `mui-table`.
 */
@Directive({ selector: 'ng-template[muiTableRowActions]', standalone: true })
export class TableRowActions {
  readonly template = inject<TemplateRef<{ $implicit: Row; index: number }>>(TemplateRef);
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
  protected readonly l = injectLabels();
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
  /**
   * Name of a unique, stable field on each row (e.g. `id`). When set, rendered rows are tracked and
   * expanded rows are remembered by this key, so sorting/filtering moves DOM rows instead of
   * re-patching them and replacing `rows` with fresh objects keeps expansion state.
   */
  rowKey = input<string | undefined>(undefined);
  /** Text shown when there are no rows. */
  emptyMessage = input('No data');
  /** Adds a menu for showing and hiding columns. */
  columnToggle = input(false, { transform: booleanAttribute });
  /** Keys of hidden columns. Two-way bindable with `[(hiddenColumns)]`. */
  hiddenColumns = model<readonly string[]>([]);
  /**
   * Row height in px. Above 0, only visible rows are rendered; every row must have this height.
   * Expandable rows work too: an expanded row adds `virtualDetailHeight` px.
   */
  virtualRowHeight = input(0, { transform: numberAttribute });
  /** Height in px of an expanded detail row when `virtualRowHeight` is set; longer content scrolls inside it. */
  virtualDetailHeight = input(160, { transform: numberAttribute });
  /** Height in px of the scrolling area when `virtualRowHeight` is set. */
  viewportHeight = input(400, { transform: numberAttribute });

  /** Shows a search box above the table. Two-way bindable with `[(search)]`. */
  searchable = input(false, { transform: booleanAttribute });
  search = model('');
  /** Column filters (filterable columns). Two-way bindable with `[(filters)]`. */
  filters = model<TableFilters>({});
  /** Applies `search` and `filters` in the browser. Leave off to filter on the server. */
  clientFilter = input(false, { transform: booleanAttribute });
  /** Rows per page. 0 shows all rows. Pages are computed in the browser. */
  pageSize = input(0, { transform: numberAttribute });
  /** Current page, from 1. Two-way bindable with `[(page)]`. */
  page = model(1);
  /** Total rows when you page on the server. Leave unset for browser paging. */
  totalRows = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown): number | undefined =>
      v === undefined || v === null || v === '' || !Number.isFinite(Number(v))
        ? undefined
        : Number(v),
  });
  /** Shows an add-row button in the toolbar. Handle `rowAdd` and pass the new row back in `rows`. */
  addable = input(false, { transform: booleanAttribute });
  /** Text overrides (for translation). Missing keys keep the English default. */
  labels = input<Partial<TableLabels>>({});

  /** Emitted when the user edits a cell in an `editable` column. */
  readonly cellChange = output<TableCellChange>();
  /** Emitted whenever the user clicks a sortable column header. */
  readonly sortChange = output<SortState>();
  /** Emitted when the user presses the add-row button (shown when `addable` is set). */
  readonly rowAdd = output<void>();

  protected readonly captionId = `mui-table-caption-${tableUid++}`;

  /** Id of the suggestion list of a `combobox` column. */
  protected listId(col: TableColumn): string {
    // The index keeps ids unique and valid whatever characters the key holds.
    return `${this.captionId}-list-${this.columns().indexOf(col)}`;
  }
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
  protected readonly rowActions = contentChild(TableRowActions);
  private readonly cellTemplates = contentChildren(TableCell);
  protected readonly t = computed<TableLabels>(() => ({
    ...DEFAULT_TABLE_LABELS,
    ...(this.config.labels?.table as Partial<TableLabels> | undefined),
    ...this.labels(),
  }));
  private readonly config = inject(MUSHILU_UI_CONFIG);
  private readonly injector = inject(Injector);
  private commitTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly clearCommitTimer = inject(DestroyRef).onDestroy(() =>
    clearTimeout(this.commitTimer),
  );
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly editorRef = viewChild<ElementRef<HTMLElement>>('editor');

  protected cellTemplate(key: string): TemplateRef<{ $implicit: Row; value: unknown }> | null {
    return this.cellTemplates().find((c) => c.key() === key)?.template ?? null;
  }

  // ---------- inline editing ----------
  protected readonly editing = signal<{ row: Row; key: string; index: number } | null>(null);

  protected isEditing(row: Row, key: string): boolean {
    const e = this.editing();
    return !!e && e.row === row && e.key === key;
  }

  protected startEdit(row: Row, col: TableColumn, index: number): void {
    this.editing.set({ row, key: col.key, index });
    afterNextRender(() => this.editorRef()?.nativeElement.focus(), { injector: this.injector });
  }

  /** Ends the edit and, when the editor had focus (keyboard), returns focus to the cell's button. */
  private endEdit(restoreFocus: boolean): void {
    const e = this.editing();
    this.editing.set(null);
    if (!e || !restoreFocus) return;
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>(`[data-cell="${CSS.escape(`${e.index}:${e.key}`)}"]`)
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** Ends the edit; emits when the value differs. */
  protected commit(
    row: Row,
    col: TableColumn,
    value: string | boolean,
    restoreFocus = false,
  ): void {
    this.endEdit(restoreFocus);
    const previous = row[col.key];
    const same =
      typeof value === 'boolean' ? Boolean(previous) === value : String(previous ?? '') === value;
    if (!same) this.cellChange.emit({ row, key: col.key, value, previous });
  }

  protected cancelEdit(): void {
    this.endEdit(true);
  }

  protected onEditorKey(event: KeyboardEvent, row: Row, col: TableColumn): void {
    const el = event.currentTarget as HTMLInputElement | HTMLSelectElement;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (col.type === 'select') {
        this.endEdit(true); // the change event already committed any new choice; Enter on an untouched select keeps the value
      } else if (col.type === 'combobox') {
        // A browser may apply a highlighted suggestion only after keydown: read the value one tick later.
        clearTimeout(this.commitTimer); // H-B-972f3f: cancelled on destroy / superseded
        this.commitTimer = setTimeout(() => {
          if (this.isEditing(row, col.key)) this.commit(row, col, el.value, true);
        });
      } else {
        this.commit(row, col, el.value, true);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.cancelEdit();
    }
  }

  protected onEditorBlur(event: Event, row: Row, col: TableColumn): void {
    // Escape already cleared the edit; skip the blur that follows the element being removed.
    if (!this.isEditing(row, col.key)) return;
    if (col.type === 'select') {
      this.endEdit(false); // leaving a select untouched must not clear a value that has no matching option
      return;
    }
    this.commit(row, col, (event.currentTarget as HTMLInputElement | HTMLSelectElement).value);
  }

  protected optionLabel(col: TableColumn, row: Row): string {
    return cellText(col, row, this.t().checked, this.t().unchecked);
  }

  protected checkedOf(row: Row, key: string): boolean {
    return Boolean(row[key]);
  }

  // ---------- filters, search chips ----------
  protected setFilter(key: string, value: string): void {
    const next = { ...this.filters() };
    if (value === '') delete next[key];
    else next[key] = value;
    this.filters.set(next);
    this.page.set(1);
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
  }

  protected readonly chips = computed(() => {
    const t = this.t();
    const out: { id: string; label: string }[] = [];
    const q = this.search().trim();
    if (q) out.push({ id: '', label: `${t.search}: ${q}` });
    for (const col of this.columns()) {
      const v = this.filters()[col.key];
      if (v === undefined || v === '') continue;
      const shown =
        col.type === 'select'
          ? (col.options?.find((o) => o.value === v)?.label ?? v)
          : col.type === 'checkbox'
            ? v === 'true'
              ? t.checked
              : t.unchecked
            : v;
      out.push({ id: col.key, label: `${col.label}: ${shown}` });
    }
    return out;
  });

  protected removeChip(id: string): void {
    if (id === '') this.onSearch('');
    else this.setFilter(id, '');
  }

  protected clearAllFilters(): void {
    this.search.set('');
    this.filters.set({});
    this.page.set(1);
  }

  protected readonly hasFilterRow = computed(() => this.visibleColumns().some((c) => c.filterable));

  // ---------- paging ----------
  /**
   * One lowercase search string per row (shown columns only), rebuilt only when rows, columns or
   * labels change — not on every keystroke. Computed lazily: untouched until the user searches.
   */
  private readonly searchIndex = computed(() =>
    buildSearchIndex(this.rows(), this.visibleColumns(), this.t().checked, this.t().unchecked),
  );

  protected readonly filteredRows = computed<readonly Row[]>(() => {
    if (!this.clientFilter()) return this.rows();
    // Search looks at the shown columns; column filters keep working when their column is hidden.
    let rows = this.rows();
    const needle = this.search().trim().toLocaleLowerCase();
    if (needle) {
      const index = this.searchIndex();
      rows = rows.filter((_, i) => index[i]?.includes(needle));
    }
    return filterRows(
      rows,
      this.columns(),
      '',
      this.filters(),
      this.t().checked,
      this.t().unchecked,
    );
  });
  protected readonly total = computed(() => this.totalRows() ?? this.filteredRows().length);
  protected readonly pages = computed(() => pageCount(this.total(), this.pageSize()));
  protected readonly currentPage = computed(() => Math.min(Math.max(1, this.page()), this.pages()));

  /** Keep `page` (two-way bound) in step with what is shown after rows shrink or filters change. */
  private readonly clampPage = effect(() => {
    const shown = this.currentPage();
    if (this.pageSize() > 0 && this.totalRows() === undefined && this.page() !== shown)
      this.page.set(shown);
  });

  protected goTo(p: number): void {
    if (p === this.currentPage()) return;
    this.page.set(Math.min(Math.max(1, p), this.pages()));
  }

  private readonly expanded = signal<ReadonlySet<unknown>>(new Set());

  private expandKey(row: Row): unknown {
    const key = this.rowKey();
    return key === undefined ? row : (row[key] ?? row);
  }

  /** `@for` track function: row key when `rowKey` is set, else the position. */
  protected trackRow(index: number, row: Row): unknown {
    const key = this.rowKey();
    return key === undefined ? index : (row[key] ?? index);
  }
  private readonly scrollTop = signal(0);

  protected readonly hiddenSet = computed(() => new Set(this.hiddenColumns()));

  protected readonly visibleColumns = computed(() =>
    this.columns().filter((c) => !this.hiddenSet().has(c.key)),
  );

  protected readonly columnCount = computed(
    () =>
      this.visibleColumns().length +
      (this.selectable() ? 1 : 0) +
      (this.detail() ? 1 : 0) +
      (this.rowActions() ? 1 : 0),
  );

  protected readonly sortedRows = computed<readonly Row[]>(() => {
    const rows = this.filteredRows();
    const { key, direction } = this.sortState();
    if (!this.clientSort() || !direction) return rows;
    const sign = direction === 'asc' ? 1 : -1;
    const collator = COLLATOR;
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

  /** The current page of sorted rows (all rows when not paging or when paging on the server). */
  protected readonly pagedRows = computed<readonly Row[]>(() => {
    const size = this.pageSize();
    if (size <= 0 || this.totalRows() !== undefined) return this.sortedRows();
    const start = (this.currentPage() - 1) * size;
    return this.sortedRows().slice(start, start + size);
  });

  /** Sorted indices (in the current page) of expanded rows; only built for windowed tables with details. */
  private readonly expandedIndices = computed<readonly number[]>(() => {
    if (this.virtualRowHeight() <= 0 || !this.detail() || this.expanded().size === 0) return [];
    const out: number[] = [];
    this.pagedRows().forEach((row, i) => {
      if (this.isExpanded(row)) out.push(i);
    });
    return out;
  });

  protected readonly window = computed(
    () => {
      const total = this.pagedRows().length;
      const height = this.virtualRowHeight();
      if (height <= 0) return { start: 0, end: total, before: 0, after: 0 };
      const detailHeight = this.virtualDetailHeight();
      const open = this.expandedIndices();
      // Number of expanded rows strictly before row i (binary search over the sorted indices).
      const openBefore = (i: number): number => {
        let lo = 0;
        let hi = open.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if ((open[mid] ?? 0) < i) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      };
      const top = (i: number): number => i * height + openBefore(i) * detailHeight;
      const bottom = (i: number): number => top(i) + height + (open.includes(i) ? detailHeight : 0);
      // First row whose bottom edge is below the scroll offset.
      const scroll = this.scrollTop();
      let lo = 0;
      let hi = Math.max(0, total - 1);
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (bottom(mid) > scroll) hi = mid;
        else lo = mid + 1;
      }
      const first = lo;
      // First row that starts below the bottom of the viewport.
      const limit = scroll + this.viewportHeight();
      lo = first;
      hi = total;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (top(mid) >= limit) hi = mid;
        else lo = mid + 1;
      }
      const start = Math.max(0, first - OVERSCAN);
      const end = Math.min(total, lo + OVERSCAN);
      const totalHeight = total * height + open.length * detailHeight;
      return { start, end, before: top(start), after: totalHeight - top(end) };
    },
    {
      // Scrolling inside the same rows must not re-slice and re-diff the rendered rows.
      equal: (a, b) =>
        a.start === b.start && a.end === b.end && a.before === b.before && a.after === b.after,
    },
  );

  protected readonly renderedRows = computed(() =>
    this.pagedRows().slice(this.window().start, this.window().end),
  );

  private readonly selectedSet = computed(() => new Set(this.selection()));
  /** Rows the header checkbox acts on: the current page when paging, else every filtered row. */
  protected readonly selectScope = computed<readonly Row[]>(() =>
    this.pageSize() > 0 ? this.pagedRows() : this.filteredRows(),
  );
  protected readonly allSelected = computed(
    () =>
      this.selectScope().length > 0 && this.selectScope().every((r) => this.selectedSet().has(r)),
  );
  protected readonly someSelected = computed(
    () => !this.allSelected() && this.selectScope().some((r) => this.selectedSet().has(r)),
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
    // Only the rows in view change; selected rows hidden by a filter stay selected.
    const shown = new Set(this.selectScope());
    this.selection.set(
      this.allSelected()
        ? this.selection().filter((r) => !shown.has(r))
        : [...this.selection(), ...this.selectScope().filter((r) => !this.selectedSet().has(r))],
    );
  }

  protected isExpanded(row: Row): boolean {
    return this.expanded().has(this.expandKey(row));
  }

  protected toggleExpanded(row: Row): void {
    const next = new Set(this.expanded());
    const key = this.expandKey(row);
    if (!next.delete(key)) next.add(key);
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

  protected readonly String = String;

  protected cellValue(row: Readonly<Record<string, unknown>>, key: string): string {
    return String(row[key] ?? '');
  }
}
