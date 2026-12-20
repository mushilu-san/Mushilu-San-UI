import type { MushiluCommonLabels } from './labels';
import { InjectionToken, makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';

/**
 * Global library configuration.
 * (The unused `idPrefix` option was removed — see H-D-c3eb0a.)
 */
export interface MushiluUiConfig {
  /**
   * Text overrides for translation. Missing keys keep the English default.
   */
  labels?: {
    /** Built-in accessible names shared by many components (see `DEFAULT_LABELS` for keys). */
    common?: MushiluCommonLabels;
  };
}

export const MUSHILU_UI_CONFIG = new InjectionToken<MushiluUiConfig>('MUSHILU_UI_CONFIG', {
  factory: () => ({}),
});

export function provideMushiluUi(config: MushiluUiConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: MUSHILU_UI_CONFIG, useValue: { ...config } }]);
}
