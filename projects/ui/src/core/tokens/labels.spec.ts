import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DEFAULT_LABELS, injectLabels } from './labels';
import { provideMushiluUi } from './provider';

function labels() {
  return TestBed.runInInjectionContext(() => injectLabels());
}

describe('injectLabels (H-A-24b772)', () => {
  it('falls back to English defaults and fills placeholders', () => {
    TestBed.configureTestingModule({});
    expect(labels()('close')).toBe(DEFAULT_LABELS.close);
    expect(labels()('digitOf', 2, 6)).toBe('Digit 2 of 6');
  });

  it('uses provideMushiluUi overrides, which can reorder placeholders', () => {
    TestBed.configureTestingModule({
      providers: [
        provideMushiluUi({ labels: { common: { digitOf: 'ספרה {1} מתוך {0}', close: 'סגור' } } }),
      ],
    });
    expect(labels()('close')).toBe('סגור');
    expect(labels()('digitOf', 2, 6)).toBe('ספרה 6 מתוך 2');
    expect(labels()('clearAll')).toBe(DEFAULT_LABELS.clearAll);
  });
});
