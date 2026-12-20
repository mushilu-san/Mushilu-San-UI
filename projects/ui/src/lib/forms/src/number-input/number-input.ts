import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { injectLabels, useCva } from '@mushilu-san/ui';

/** Attribute-friendly number transform: `min="0"` → 0; blank/invalid → `null` (no limit). */
function toNumberOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Parses user-typed text in the given locale: localized digits (Arabic-Indic, Persian, …), group
 * separators and decimal mark. Rejects hex/binary/exponent forms that `Number()` would accept.
 * Returns `null` when the text is not (yet) a plain decimal number.
 */
export function parseLocaleNumber(text: string, locale: string): number | null {
  let group = ',';
  let decimal = '.';
  let minus = '-';
  const digits = new Map<string, string>();
  try {
    for (const p of new Intl.NumberFormat(locale).formatToParts(-11111.5)) {
      if (p.type === 'group') group = p.value;
      else if (p.type === 'decimal') decimal = p.value;
      else if (p.type === 'minusSign') minus = p.value;
    }
    const plain = new Intl.NumberFormat(locale, { useGrouping: false });
    for (let d = 0; d <= 9; d++) digits.set(plain.format(d), String(d));
  } catch {
    // Unknown locale: fall back to en-US-style parsing.
  }
  let out = '';
  for (const ch of text.trim().replace(/[\u200e\u200f\u061c]/g, '')) {
    const mapped = digits.get(ch);
    if (mapped !== undefined) out += mapped;
    else if (ch === decimal) out += '.';
    else if (/[\s\u00a0\u202f']/.test(ch) || ch === group) continue;
    else if (ch === minus || ch === '-' || ch === '\u2212') out += '-';
    else if (ch === '+' || ch === '.') out += ch;
    else return null;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(out)) return null;
  const n = Number(out);
  return Number.isFinite(n) ? n : null;
}

/** NumberInput — numeric spinbutton with stepper buttons, limits and locale formatting. */
@Component({
  selector: 'mui-number-input',
  standalone: true,
  template: `
    <button
      type="button"
      class="step"
      part="decrement"
      tabindex="-1"
      [attr.aria-label]="l('decrease', label())"
      [attr.aria-disabled]="isDisabled() || atMin() || null"
      (click)="stepBy(-1)"
    >
      <span aria-hidden="true">−</span>
    </button>
    <input
      class="field"
      part="input"
      type="text"
      inputmode="decimal"
      role="spinbutton"
      autocomplete="off"
      [attr.aria-label]="label()"
      [attr.aria-valuenow]="value()"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuemax]="max()"
      [attr.aria-valuetext]="value() === null ? null : formatted()"
      [attr.aria-disabled]="isDisabled() || null"
      [readOnly]="isDisabled()"
      [value]="editing() ? raw() : formatted()"
      (focus)="onFocus()"
      (input)="onInput($event)"
      (blur)="onBlur()"
      (keydown)="onKeydown($event)"
    />
    <button
      type="button"
      class="step"
      part="increment"
      tabindex="-1"
      [attr.aria-label]="l('increase', label())"
      [attr.aria-disabled]="isDisabled() || atMax() || null"
      (click)="stepBy(1)"
    >
      <span aria-hidden="true">+</span>
    </button>
  `,
  styleUrl: './number-input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumberInput), multi: true },
  ],
  host: { '[attr.part]': '"root"', '[attr.data-disabled]': 'isDisabled() || null' },
})
export class NumberInput implements ControlValueAccessor {
  protected readonly l = injectLabels();
  /** Current number, or `null` when empty. Two-way bindable with `[(value)]`. */
  value = model<number | null>(null);
  /** Accessible name of the field. */
  label = input.required<string>();
  /** Smallest allowed number. */
  min = input<number | null, unknown>(null, { transform: toNumberOrNull });
  /** Largest allowed number. */
  max = input<number | null, unknown>(null, { transform: toNumberOrNull });
  /** Amount added or removed per step. */
  step = input(1, { transform: numberAttribute });
  /** BCP 47 locale for formatting. */
  locale = input('en-US');
  /** `Intl.NumberFormat` options used while the field is not focused. */
  format = input<Intl.NumberFormatOptions>({});
  /** Disables the field. */
  disabled = input(false, { transform: booleanAttribute });

  private readonly _cva = useCva<number | null>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;
  protected readonly editing = signal(false);
  protected readonly raw = signal('');

  private readonly formatter = computed(() => new Intl.NumberFormat(this.locale(), this.format()));
  private readonly decimal = computed(
    () =>
      new Intl.NumberFormat(this.locale()).formatToParts(1.5).find((p) => p.type === 'decimal')
        ?.value ?? '.',
  );
  protected readonly formatted = computed(() => {
    const v = this.value();
    return v === null ? '' : this.formatter().format(v);
  });
  protected readonly atMin = computed(() => {
    const v = this.value();
    const min = this.min();
    return v !== null && min !== null && v <= min;
  });
  protected readonly atMax = computed(() => {
    const v = this.value();
    const max = this.max();
    return v !== null && max !== null && v >= max;
  });

  protected stepBy(direction: number): void {
    if (this.isDisabled()) return;
    const step = this.step() || 1;
    const decimals = (String(step).split('.')[1] ?? '').length;
    const next = (this.value() ?? 0) + direction * step;
    this.commit(this.clamp(Number(next.toFixed(Math.max(decimals, 6)))));
    this.raw.set(this.plain(this.value()));
  }

  protected onFocus(): void {
    this.raw.set(this.plain(this.value()));
    this.editing.set(true);
  }

  protected onInput(event: Event): void {
    if (this.isDisabled()) return;
    const text = (event.currentTarget as HTMLInputElement).value;
    this.raw.set(text);
    if (!text.trim()) {
      this.commit(null);
      return;
    }
    const parsed = parseLocaleNumber(text, this.locale());
    if (parsed !== null) this.commit(parsed);
  }

  protected onBlur(): void {
    this.editing.set(false);
    const v = this.value();
    if (v !== null && this.clamp(v) !== v) this.commit(this.clamp(v));
    this._cva.onTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    const amount = steps[event.key];
    const limit = event.key === 'Home' ? this.min() : event.key === 'End' ? this.max() : null;
    if (amount !== undefined) {
      event.preventDefault();
      this.stepBy(amount);
    } else if (limit !== null && !this.isDisabled()) {
      event.preventDefault();
      this.commit(limit);
      this.raw.set(this.plain(limit));
    }
  }

  private plain(v: number | null): string {
    return v === null ? '' : String(v).replace('.', this.decimal());
  }

  private clamp(v: number): number {
    return Math.min(this.max() ?? Infinity, Math.max(this.min() ?? -Infinity, v));
  }

  private commit(v: number | null): void {
    if (v === this.value()) return;
    this.value.set(v);
    this._cva.onChange(v);
  }

  writeValue(v: number | null): void {
    this.value.set(v ?? null);
    this.raw.set(this.plain(v ?? null));
  }
  registerOnChange(fn: (v: number | null) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
