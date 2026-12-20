import type { TableColumn, TableFilters } from './table.types';

type Row = Readonly<Record<string, unknown>>;

/** Text of a cell: the option label for a `select` column, else the stringified value. */
export function cellText(col: TableColumn, row: Row, yes = 'Yes', no = 'No'): string {
  const v = row[col.key];
  if (col.type === 'checkbox') return v ? yes : no;
  if (col.type === 'select') {
    const opt = col.options?.find((o) => o.value === String(v ?? ''));
    return opt?.label ?? String(v ?? '');
  }
  return String(v ?? '');
}

/**
 * Lowercase searchable text per row (cells joined with a separator that cannot be typed, so a
 * search never matches across two cells). Index `i` belongs to `rows[i]`.
 */
export function buildSearchIndex(
  rows: readonly Row[],
  columns: readonly TableColumn[],
  yes = 'Yes',
  no = 'No',
): readonly string[] {
  return rows.map((row) =>
    columns
      .map((c) => cellText(c, row, yes, no))
      .join('\u0001')
      .toLocaleLowerCase(),
  );
}

/** Keeps rows that match the search text (any searched column) and every column filter. Case-insensitive. */
export function filterRows(
  rows: readonly Row[],
  columns: readonly TableColumn[],
  search: string,
  filters: TableFilters,
  yes = 'Yes',
  no = 'No',
): readonly Row[] {
  const needle = search.trim().toLocaleLowerCase();
  const active = columns.filter((c) => (filters[c.key] ?? '') !== '');
  if (!needle && active.length === 0) return rows;
  return rows.filter((row) => {
    if (
      needle &&
      !columns.some((c) => cellText(c, row, yes, no).toLocaleLowerCase().includes(needle))
    )
      return false;
    return active.every((c) => {
      const f = filters[c.key] ?? '';
      if (c.type === 'select') return String(row[c.key] ?? '') === f;
      if (c.type === 'checkbox') return String(Boolean(row[c.key])) === f;
      return cellText(c, row, yes, no).toLocaleLowerCase().includes(f.toLocaleLowerCase());
    });
  });
}

export function pageCount(total: number, pageSize: number): number {
  return pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
}
