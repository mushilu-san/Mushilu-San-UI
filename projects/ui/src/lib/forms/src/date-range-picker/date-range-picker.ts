import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { useCva } from '@mushilu-san/ui';
import { DatePicker } from '../date-picker/date-picker';
import type { DateRange } from './date-range-picker.types';

const EMPTY: DateRange = { start: null, end: null };

/** DateRangePicker — two linked date pickers; neither side can cross the other. */
@Component({
  selector: 'mui-date-range-picker',
  standalone: true,
  imports: [DatePicker],
  template: `
    <div class="field">
      <span class="caption" aria-hidden="true">{{ startLabel() }}</span>
      <mui-date-picker
        role="group"
        [attr.aria-label]="startLabel()"
        [placeholder]="startLabel()"
        [value]="value().start"
        [minDate]="minDate()"
        [maxDate]="value().end ?? maxDate()"
        [locale]="locale()"
        [disabled]="isDisabled()"
        (valueChange)="set({ start: $event, end: value().end })"
      />
    </div>
    <div class="field">
      <span class="caption" aria-hidden="true">{{ endLabel() }}</span>
      <mui-date-picker
        role="group"
        [attr.aria-label]="endLabel()"
        [placeholder]="endLabel()"
        [value]="value().end"
        [minDate]="value().start ?? minDate()"
        [maxDate]="maxDate()"
        [locale]="locale()"
        [disabled]="isDisabled()"
        (valueChange)="set({ start: value().start, end: $event })"
      />
    </div>
  `,
  styleUrl: './date-range-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateRangePicker), multi: true },
  ],
  host: { role: 'group', '[attr.part]': '"root"' },
})
export class DateRangePicker implements ControlValueAccessor {
  /** Selected range. Two-way bindable with `[(value)]`. */
  value = model<DateRange>(EMPTY);
  /** Label of the first date. */
  startLabel = input('Start date');
  /** Label of the second date. */
  endLabel = input('End date');
  /** Earliest selectable date. */
  minDate = input<Date | null>(null);
  /** Latest selectable date. */
  maxDate = input<Date | null>(null);
  /** BCP 47 locale. Default `en-US`. */
  locale = input('en-US');
  /** Disables both pickers. */
  disabled = input(false, { transform: booleanAttribute });

  private readonly _cva = useCva<DateRange>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;

  protected set(range: DateRange): void {
    this.value.set(range);
    this._cva.onChange(range);
    this._cva.onTouched();
  }

  writeValue(v: DateRange | null): void {
    this.value.set(v ?? EMPTY);
  }
  registerOnChange(fn: (v: DateRange) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
