import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { collectTokens } from './collect-tokens.mjs';

describe('collectTokens', () => {
  it('reads the first :root block and skips comments and the raw palette', () => {
    const css = `:root {
      /* --mui-ignored: 1; */
      --mui-palette-blue-600: #2563eb;
      --mui-color-primary: var(--mui-palette-blue-600);
      --mui-space-1: 4px;
    }
    [data-theme='dark'] {
      --mui-color-primary: red;
    }`;
    expect(collectTokens(css)).toEqual([
      { name: '--mui-color-primary', value: 'var(--mui-palette-blue-600)' },
      { name: '--mui-space-1', value: '4px' },
    ]);
  });

  it('finds every documented category in the real stylesheet', () => {
    const tokens = collectTokens(readFileSync('projects/ui/src/styles/tokens.css', 'utf8'));
    for (const prefix of ['color', 'space', 'radius', 'shadow', 'font', 'z', 'duration']) {
      expect(tokens.some((t) => t.name.startsWith(`--mui-${prefix}-`))).toBe(true);
    }
  });
});
