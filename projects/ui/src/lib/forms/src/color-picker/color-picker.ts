import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { handleRovingFocus, resolveDirection, useCva } from '@mushilu-san/ui';

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** `#abc` / `ABCDEF` to `#aabbcc` form, or null when not a hex colour. */
function normalizeHex(text: string): string | null {
  const digits = HEX.exec(text.trim())?.[1]?.toLowerCase();
  if (!digits) return null;
  return '#' + (digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits);
}

/** ColorPicker — preset swatches plus a hex field. */
@Component({
  selector: 'mui-color-picker',
  standalone: true,
  template: `
    <div class="swatches" role="radiogroup" [attr.aria-label]="label() + ' swatches'">
      @for (swatch of swatches(); track swatch; let i = $index) {
        <button
          type="button"
          class="swatch"
          part="swatch"
          role="radio"
          [style.--swatch]="swatch"
          [attr.aria-label]="swatch"
          [attr.aria-checked]="isChecked(swatch)"
          [attr.aria-disabled]="isDisabled() || null"
          [attr.tabindex]="i === tabIndex() ? 0 : -1"
          (click)="commit(swatch)"
          (keydown)="onKeydown($event, i)"
        >
          <span aria-hidden="true">{{ isChecked(swatch) ? '✓' : '' }}</span>
        </button>
      }
    </div>
    <label class="hex">
      <span class="preview" aria-hidden="true" [style.background]="value() || null"></span>
      <input
        part="hex"
        type="text"
        spellcheck="false"
        dir="ltr"
        maxlength="7"
        [attr.aria-label]="label() + ' hex value'"
        [attr.aria-invalid]="invalid() || null"
        [value]="value()"
        [readOnly]="isDisabled()"
        (change)="onHex($event)"
        (blur)="touched()"
      />
    </label>
  `,
  styleUrl: './color-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ColorPicker), multi: true },
  ],
  host: { role: 'group', '[attr.aria-label]': 'label()', '[attr.part]': '"root"' },
})
export class ColorPicker implements ControlValueAccessor {
  /** Colour as `#rrggbb`, or empty. Two-way bindable with `[(value)]`. */
  value = model('');
  /** Accessible name. */
  label = input.required<string>();
  /** Preset hex colours. */
  swatches = input<readonly string[]>([
    '#000000',
    '#ffffff',
    '#dc2626',
    '#d97706',
    '#16a34a',
    '#2563eb',
    '#7c3aed',
  ]);
  /** Disables the control. */
  disabled = input(false, { transform: booleanAttribute });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _cva = useCva<string>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;
  protected readonly invalid = signal(false);

  protected readonly tabIndex = computed(() =>
    Math.max(
      0,
      this.swatches().findIndex((s) => this.isChecked(s)),
    ),
  );

  protected isChecked(swatch: string): boolean {
    return normalizeHex(swatch) === normalizeHex(this.value());
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const items = Array.from(this.el.nativeElement.querySelectorAll<HTMLElement>('.swatch'));
    const rtl = resolveDirection(this.el.nativeElement) === 'rtl';
    const moved = handleRovingFocus(event, items, items[index] ?? null, {
      orientation: 'both',
      rtl,
    });
    // Radio groups select as focus moves.
    const focused = this.el.nativeElement.ownerDocument.activeElement;
    if (moved) this.commit(this.swatches()[items.indexOf(focused as HTMLElement)] ?? '');
  }

  protected onHex(event: Event): void {
    const field = event.currentTarget as HTMLInputElement;
    const hex = normalizeHex(field.value);
    this.invalid.set(!!field.value && !hex);
    if (hex) {
      this.commit(hex);
      field.value = hex;
    }
  }

  protected commit(color: string): void {
    const hex = normalizeHex(color);
    if (!hex || this.isDisabled()) return;
    this.invalid.set(false);
    this.value.set(hex);
    this._cva.onChange(hex);
  }

  protected touched(): void {
    this._cva.onTouched();
  }

  writeValue(v: string | null): void {
    this.value.set(normalizeHex(v ?? '') ?? '');
    this.invalid.set(false);
  }
  registerOnChange(fn: (v: string) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
