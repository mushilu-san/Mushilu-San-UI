/*
 * Primary public API surface of @mushilu-san/ui.
 * Components live in secondary entry points (e.g. @mushilu-san/ui/primitives).
 * This entry exports only the root provider and cross-cutting tokens.
 */

export { MUSHILU_UI_CONFIG, provideMushiluUi } from './core/tokens/provider';
export type { MushiluUiConfig } from './core/tokens/provider';
export { DEFAULT_LABELS, injectLabels } from './core/tokens/labels';
export type { MushiluCommonLabels, MushiluLabelKey } from './core/tokens/labels';
export { createDrag } from './core/drag/create-drag';
export type { DragCallbacks, DragSession } from './core/drag/create-drag';
export { lockScroll } from './core/scroll-lock/scroll-lock';
export { useCva } from './core/forms/use-cva';
export type { CvaState } from './core/forms/use-cva';
export { handleRovingFocus } from './core/a11y/roving-focus';
export type { RovingFocusConfig, RovingOrientation } from './core/a11y/roving-focus';
export { resolveDirection, Directionality } from './core/a11y/direction';
export type { Direction } from './core/a11y/direction';
export { computePosition } from './core/positioning/compute-position';
export type {
  Placement,
  PositionResult,
  ComputePositionOptions,
} from './core/positioning/compute-position';
