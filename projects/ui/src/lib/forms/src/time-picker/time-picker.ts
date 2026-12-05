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
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { useCva } from '@mushilu-san/ui';

const pad = (n: number) => String(n).padStart(2, '0');

/** TimePicker — hour and minute selects with a 24-hour `HH:mm` value. */
@Component({
  selector: 'mui-time-picker',
  standalone: true,
  template: `
    <select
      part="hour"
      [attr.aria-label]="label() + ', hour'"
      [disabled]="isDisabled()"
      (change)="pick($event, 0)"
      (blur)="touched()"
    >
      <option value="" [selected]="!value()">--</option>
      @for (h of hours; track h) {
        <option [value]="h" [selected]="parts()[0] === h">{{ h }}</option>
      }
    </select>
    <span aria-hidden="true">:</span>
    <select
      part="minute"
      [attr.aria-label]="label() + ', minute'"
      [disabled]="isDisabled()"
      (change)="pick($event, 1)"
      (blur)="touched()"
    >
      <option value="" [selected]="!value()">--</option>
      @for (m of minutes(); track m) {
        <option [value]="m" [selected]="parts()[1] === m">{{ m }}</option>
      }
    </select>
  `,
  styleUrl: './time-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TimePicker), multi: true },
  ],
  host: { role: 'group', '[attr.aria-label]': 'label()', '[attr.part]': '"root"', dir: 'ltr' },
})
export class TimePicker implements ControlValueAccessor {
  /** Time as `HH:mm`, or empty. Two-way bindable with `[(value)]`. */
  value = model('');
  /** Accessible name of the field. */
  label = input.required<string>();
  /** Minutes between choices. */
  minuteStep = input(1, { transform: numberAttribute });
  /** Disables both selects. */
  disabled = input(false, { transform: booleanAttribute });

  private readonly _cva = useCva<string>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;
  protected readonly hours = Array.from({ length: 24 }, (_, i) => pad(i));
  protected readonly parts = computed(() => this.value().split(':'));
  protected readonly minutes = computed(() => {
    const step = Math.max(1, this.minuteStep() || 1);
    const list = Array.from({ length: Math.ceil(60 / step) }, (_, i) => pad(i * step));
    const current = this.parts()[1];
    // Keep an off-step value visible instead of silently dropping it.
    return current && !list.includes(current) ? [...list, current].sort() : list;
  });

  protected pick(event: Event, index: 0 | 1): void {
    const picked = (event.currentTarget as HTMLSelectElement).value;
    const parts = this.value() ? [...this.parts()] : ['00', '00'];
    parts[index] = picked;
    const next = picked ? parts.join(':') : '';
    this.value.set(next);
    this._cva.onChange(next);
  }

  protected touched(): void {
    this._cva.onTouched();
  }

  writeValue(v: string | null): void {
    this.value.set(v ?? '');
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
