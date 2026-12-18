export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  key: string;
  direction: SortDirection;
}

/** How a cell is shown, edited and filtered. `text` is the default. */
export type TableCellType = 'text' | 'select' | 'checkbox' | 'date' | 'combobox';

export interface TableOption {
  value: string;
  label: string;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  /**
   * Cell type. `select` needs `options` and only allows them. `combobox` is free text that suggests
   * `options` while typing (any value may be entered). Default `text`.
   */
  type?: TableCellType;
  /** Lets the user edit this column's cells in place; emits `cellChange`. */
  editable?: boolean;
  /** Choices for a `select` column (also its filter and labels), or suggestions for a `combobox` column. */
  options?: readonly TableOption[];
  /** Adds a filter control for this column (under the header, or in the filter panel with `filterMode="popover"`). */
  filterable?: boolean;
  /** Column width, any CSS length (for example `8rem`). The remaining columns share the rest. */
  width?: string;
  /** Horizontal alignment of the header and cells. Default `start`. */
  align?: 'start' | 'center';
}

/** Column key → filter text (or the chosen option value for `select`/`checkbox` columns). */
export type TableFilters = Record<string, string>;

/** Emitted when the user edits a cell. The table never changes `rows` itself: update your data. */
export interface TableCellChange {
  row: Readonly<Record<string, unknown>>;
  key: string;
  value: string | boolean;
  previous: unknown;
}

/** Text the table shows. Override any of these to translate it. */
export interface TableLabels {
  search: string;
  searchPlaceholder: string;
  clearAll: string;
  removeFilter: string;
  allOption: string;
  filterBy: string;
  edit: string;
  selected: string;
  /** Name of the bar that appears when rows are selected. */
  bulkActions: string;
  clearSelection: string;
  previous: string;
  next: string;
  page: string;
  of: string;
  rows: string;
  filtersLabel: string;
  checked: string;
  unchecked: string;
  /** Name of the row-actions column header (screen readers only). */
  actions: string;
  addRow: string;
  /** Name of the button that opens the filter panel (`filterMode="popover"`). */
  filters: string;
}

export const DEFAULT_TABLE_LABELS: TableLabels = {
  search: 'Search table',
  searchPlaceholder: 'Search…',
  clearAll: 'Clear all',
  removeFilter: 'Remove filter',
  allOption: 'All',
  filterBy: 'Filter by',
  edit: 'Edit',
  selected: 'selected',
  bulkActions: 'Bulk actions',
  clearSelection: 'Clear selection',
  previous: 'Previous page',
  next: 'Next page',
  page: 'Page',
  of: 'of',
  rows: 'rows',
  filtersLabel: 'Active filters',
  checked: 'Yes',
  unchecked: 'No',
  actions: 'Actions',
  addRow: 'Add row',
  filters: 'Filters',
};
