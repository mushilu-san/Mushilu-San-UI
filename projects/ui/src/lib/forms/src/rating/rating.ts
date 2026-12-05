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
  numberAttribute,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { resolveDirection, useCva } from '@mushilu-san/ui';

/** Rating — star score as a slider, with optional half stars. */
@Component({
  selector: 'mui-rating',
  standalone: true,
  template: `
    @for (star of stars(); track star.index) {
      <!-- Pointer shortcut; the host slider handles the keyboard. -->
      <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
      <span
        class="star"
        part="star"
        aria-hidden="true"
        [style.--fill]="star.fill"
        (click)="onClick($event, star.index)"
        >★</span
      >
    }
  `,
  styleUrl: './rating.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Rating), multi: true }],
  host: {
    role: 'slider',
    '[attr.part]': '"root"',
    '[attr.tabindex]': 'isDisabled() ? -1 : 0',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuetext]': 'value() + " of " + max()',
    '[attr.aria-readonly]': 'readonly() || null',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '(keydown)': 'onKeydown($event)',
    '(blur)': 'onBlur()',
  },
})
export class Rating implements ControlValueAccessor {
  /** Score from 0 to `max`. Two-way bindable with `[(value)]`. */
  value = model(0);
  /** Accessible name. */
  label = input.required<string>();
  /** Number of stars. */
  max = input(5, { transform: numberAttribute });
  /** Allows scores like 3.5. */
  half = input(false, { transform: booleanAttribute });
  /** Shows a score that cannot be changed. */
  readonly = input(false, { transform: booleanAttribute });
  /** Disables the control. */
  disabled = input(false, { transform: booleanAttribute });

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _cva = useCva<number>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;

  protected readonly stars = computed(() =>
    Array.from({ length: this.max() }, (_, index) => ({
      index,
      fill: `${Math.min(1, Math.max(0, this.value() - index)) * 100}%`,
    })),
  );

  protected onClick(event: MouseEvent, index: number): void {
    let score = index + 1;
    if (this.half()) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const left = event.clientX < rect.left + rect.width / 2;
      if (left !== (resolveDirection(this.el.nativeElement) === 'rtl')) score -= 0.5;
    }
    this.set(score);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const step = this.half() ? 0.5 : 1;
    const forward = resolveDirection(this.el.nativeElement) === 'rtl' ? -step : step;
    const targets: Record<string, number> = {
      ArrowRight: this.value() + forward,
      ArrowLeft: this.value() - forward,
      ArrowUp: this.value() + step,
      ArrowDown: this.value() - step,
      Home: 0,
      End: this.max(),
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.set(next);
  }

  protected onBlur(): void {
    this._cva.onTouched();
  }

  private set(score: number): void {
    if (this.isDisabled() || this.readonly()) return;
    const next = Math.min(this.max(), Math.max(0, score));
    this.value.set(next);
    this._cva.onChange(next);
  }

  writeValue(v: number | null): void {
    this.value.set(v ?? 0);
  }
  registerOnChange(fn: (v: number) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
