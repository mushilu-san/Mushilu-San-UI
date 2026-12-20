import { describe, expect, it } from 'vitest';
import { lockScroll } from './scroll-lock';

describe('lockScroll (H-B-524f37)', () => {
  it('hides page overflow and restores it on release', () => {
    document.documentElement.style.overflow = 'auto';
    const release = lockScroll(document);
    expect(document.documentElement.style.overflow).toBe('hidden');
    release();
    expect(document.documentElement.style.overflow).toBe('auto');
    document.documentElement.style.overflow = '';
  });

  it('is ref-counted for stacked modals and release is idempotent', () => {
    const a = lockScroll(document);
    const b = lockScroll(document);
    a();
    a();
    expect(document.documentElement.style.overflow).toBe('hidden');
    b();
    expect(document.documentElement.style.overflow).toBe('');
  });
});
