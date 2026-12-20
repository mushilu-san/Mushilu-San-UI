import { inject } from '@angular/core';
import { MUSHILU_UI_CONFIG } from './provider';

/**
 * Built-in accessible names / UI strings shared by components. Placeholders `{0}`, `{1}` are
 * replaced with positional arguments, so translations can reorder words.
 * Override globally with `provideMushiluUi({ labels: { common: { … } } })`.
 */
export const DEFAULT_LABELS = {
  prevMonth: 'Previous month, {0}',
  nextMonth: 'Next month, {0}',
  datePicker: 'Date picker',
  goToSlide: 'Go to slide {0}',
  selectAllRows: 'Select all rows',
  selectRow: 'Select row {0}',
  toggleRowDetails: 'Toggle details, row {0}',
  breadcrumb: 'Breadcrumb',
  close: 'Close',
  dismiss: 'Dismiss',
  dismissNotification: 'Dismiss notification',
  searchOptions: 'Search options',
  commandPalette: 'Command palette',
  mainNavigation: 'Main navigation',
  moreActions: 'More actions',
  closeActions: 'Close actions',
  rowActions: 'Row actions',
  selectedItems: 'Selected {0}',
  remove: 'Remove {0}',
  clearAll: 'Clear all',
  decrease: 'Decrease {0}',
  increase: 'Increase {0}',
  selectedFiles: 'Selected files',
  uploadProgress: 'Upload progress of {0}',
  oneTimePassword: 'One-time password',
  digitOf: 'Digit {0} of {1}',
} as const;

export type MushiluLabelKey = keyof typeof DEFAULT_LABELS;
export type MushiluCommonLabels = Partial<Record<MushiluLabelKey, string>>;

/**
 * Returns a lookup for the built-in strings: config override → English default, with positional
 * `{n}` arguments substituted.
 */
export function injectLabels(): (key: MushiluLabelKey, ...args: (string | number)[]) => string {
  const overrides = inject(MUSHILU_UI_CONFIG).labels?.common;
  return (key, ...args) => {
    const template: string = overrides?.[key] ?? DEFAULT_LABELS[key];
    return template.replace(/\{(\d+)\}/g, (m, i: string) => String(args[Number(i)] ?? m));
  };
}
