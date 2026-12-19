import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('package contract', () => {
  it('exports the shipped stylesheets so `@import "@mushilu-san/ui/styles/tokens.css"` resolves', () => {
    const { exports } = JSON.parse(read('projects/ui/package.json'));
    expect(exports['./styles/*.css']).toEqual({ default: './styles/*.css' });
  });

  it('keeps the Dialog panel centered despite the reset zeroing margins', () => {
    const css = read('projects/ui/src/lib/feedback/src/dialog/dialog.css');
    expect(css).toMatch(/\.mui-dialog__panel\s*{[^}]*margin:\s*auto/);
  });
});
