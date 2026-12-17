export type StatusGridColor = 'success' | 'danger' | 'warning' | 'primary' | 'neutral';

export interface StatusGridStatus {
  value: string;
  label: string;
  /** Colour token family. Never the only cue: the cell also shows `symbol`. */
  color: StatusGridColor;
  /** Short text shown in the cell (1-2 characters). Defaults to the label's first letter. */
  symbol?: string;
}

export interface StatusGridRow {
  id: string;
  label: string;
}

export interface StatusGridColumn {
  /** Stable key, for example an ISO date or a task id. */
  key: string;
  label: string;
}

/** `cells[rowId][columnKey]` is a status value. Missing means "not set". */
export type StatusGridCells = Readonly<Record<string, Readonly<Record<string, string>>>>;

export interface StatusGridCellChange {
  rowId: string;
  column: string;
  value: string;
  previous: string | null;
}

export interface StatusGridColumnSet {
  column: string;
  value: string;
}

export interface StatusGridLabels {
  rowHeader: string;
  notSet: string;
  setColumn: string;
  chooseStatus: string;
  total: string;
  hint: string;
  legend: string;
}

export const DEFAULT_STATUS_GRID_LABELS: StatusGridLabels = {
  rowHeader: 'Name',
  notSet: 'Not set',
  setColumn: 'Set whole column',
  chooseStatus: 'Set all…',
  total: 'Total',
  legend: 'Legend',
  hint: 'Click or press Space to change status. Arrow keys move between cells. Number keys pick a status.',
};
