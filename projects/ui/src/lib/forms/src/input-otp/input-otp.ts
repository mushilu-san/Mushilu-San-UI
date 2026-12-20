import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  WritableSignal,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { injectLabels, resolveDirection, useCva } from '@mushilu-san/ui';

@Component({
  selector: 'mui-input-otp',
  standalone: true,
  templateUrl: './input-otp.html',
  styleUrl: './input-otp.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputOtp),
      multi: true,
    },
  ],
  host: {
    '[attr.data-disabled]': 'isDisabled() || null',
    '[attr.part]': '"root"',
  },
})
export class InputOtp implements ControlValueAccessor {
  protected readonly l = injectLabels();
  /** Number of characters, and therefore boxes. Default `6`. */
  length = input(6, { transform: numberAttribute });
  /** Disables every box. */
  disabled = input(false, { transform: booleanAttribute });
  /** Initial / externally controlled value. Use [(value)] for two-way binding. */
  value = input('');
  /** Emits the full code each time a character changes. */
  valueChange = output<string>();

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private selectTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly clearSelectTimer = inject(DestroyRef).onDestroy(() =>
    clearTimeout(this.selectTimer),
  );
  private readonly _cva = useCva<string>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;

  /* Positional internal state — mutated directly by user interactions */
  private readonly _slotsData: WritableSignal<string[]> = signal([]);
  private _cvaActive = false;

  constructor() {
    /* B-3: re-seed when [value] signal input changes (template-binding, non-CVA). */
    effect(() => {
      const v = this.value();
      const len = this.length();
      if (this._cvaActive) return;
      this._slotsData.set(Array.from({ length: len }, (_, i) => v[i] ?? ''));
    });

    /* B-4: resize slots when length changes in CVA mode, preserving existing content. */
    effect(() => {
      const len = this.length();
      if (!this._cvaActive) return;
      this._slotsData.update((s) => {
        if (s.length === len) return s;
        return Array.from({ length: len }, (_, i) => s[i] ?? '');
      });
    });
  }

  protected readonly indices = computed(() => Array.from({ length: this.length() }, (_, i) => i));

  protected readonly slots = this._slotsData.asReadonly();

  private getInput(idx: number): HTMLInputElement | null {
    return (
      (this.el.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('.otp-slot')[idx] ??
      null
    );
  }

  protected onInput(event: Event, idx: number): void {
    if (this.isDisabled()) return;
    const inp = event.currentTarget as HTMLInputElement;
    const raw = inp.value.replace(/\D/g, '');

    // Autofill / IME can deliver several digits into one box: spread them over the slots
    // instead of keeping only the last one.
    if (raw.length > 1) {
      const start = raw.length >= this.length() ? 0 : idx;
      const digits = raw.slice(0, this.length() - start);
      this._slotsData.update((s) => {
        const n = [...s];
        for (let i = 0; i < digits.length; i++) n[start + i] = digits[i];
        return n;
      });
      inp.value = this._slotsData()[idx] ?? '';
      this.emit();
      this.getInput(Math.min(start + digits.length, this.length() - 1))?.focus();
      return;
    }

    const char = raw ? raw[raw.length - 1] : '';

    this._slotsData.update((s) => {
      const n = [...s];
      n[idx] = char;
      return n;
    });
    inp.value = char;
    this.emit();

    if (char && idx < this.length() - 1) {
      this.getInput(idx + 1)?.focus();
    }
  }

  protected onKeydown(event: KeyboardEvent, idx: number): void {
    if (this.isDisabled()) return;

    if (event.key === 'Backspace') {
      event.preventDefault();
      if (this._slotsData()[idx]) {
        this._slotsData.update((s) => {
          const n = [...s];
          n[idx] = '';
          return n;
        });
        this.emit();
      } else if (idx > 0) {
        this._slotsData.update((s) => {
          const n = [...s];
          n[idx - 1] = '';
          return n;
        });
        this.emit();
        this.getInput(idx - 1)?.focus();
      }
    } else if (event.key === 'Delete') {
      event.preventDefault();
      this._slotsData.update((s) => {
        const n = [...s];
        n[idx] = '';
        return n;
      });
      this.emit();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      // Slots flow right-to-left visually in RTL, so the arrow direction is mirrored.
      const rtl = resolveDirection(this.el.nativeElement) === 'rtl';
      const delta = (event.key === 'ArrowRight') === rtl ? -1 : 1;
      const target = idx + (delta === 1 ? 1 : -1);
      if (target >= 0 && target < this.length()) {
        event.preventDefault();
        this.getInput(target)?.focus();
      }
    }
  }

  protected onFocus(idx: number): void {
    // B-10: idx is captured in this closure at focus time. Under fast typing, the
    // synchronous focus-transfer in onInput() can move focus again before this deferred
    // callback runs, so a stale callback must not call .select() — .select() implicitly
    // re-focuses its target, which would yank focus back to an earlier slot mid-typing and
    // misroute the next keystroke.
    clearTimeout(this.selectTimer); // H-B-972f3f: one pending select at a time, cancelled on destroy
    this.selectTimer = setTimeout(() => {
      const inp = this.getInput(idx);
      if (inp && this.document.activeElement === inp) {
        inp.select();
      }
    });
  }

  protected onPaste(event: ClipboardEvent, idx: number): void {
    event.preventDefault();
    const pasted = (event.clipboardData?.getData('text') ?? '')
      .replace(/\D/g, '')
      .slice(0, this.length() - idx);
    if (!pasted) return;

    this._slotsData.update((s) => {
      const n = [...s];
      for (let i = 0; i < pasted.length; i++) n[idx + i] = pasted[i];
      return n;
    });
    this.emit();
    this.getInput(Math.min(idx + pasted.length, this.length() - 1))?.focus();
  }

  private emit(): void {
    const val = this._slotsData().join('');
    this.valueChange.emit(val);
    this._cva.onChange(val);
  }

  protected onBlur(): void {
    this._cva.onTouched();
  }

  writeValue(v: string): void {
    const str = v ?? '';
    this._slotsData.set(Array.from({ length: this.length() }, (_, i) => str[i] ?? ''));
  }

  registerOnChange(fn: (v: string) => void): void {
    this._cvaActive = true;
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
