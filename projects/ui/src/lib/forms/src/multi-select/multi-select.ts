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
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { injectLabels, useCva } from '@mushilu-san/ui';
import type { MultiSelectOption } from './multi-select.types';

let nextId = 0;

interface Row extends MultiSelectOption {
  create?: boolean;
}

/**
 * MultiSelect — pick several values from a filterable list, shown as chips.
 * With `creatable` and no options it works as a tag input.
 */
@Component({
  selector: 'mui-multi-select',
  standalone: true,
  templateUrl: './multi-select.html',
  styleUrl: './multi-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MultiSelect), multi: true },
  ],
  host: {
    '[attr.part]': '"root"',
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.data-disabled]': 'isDisabled() || null',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class MultiSelect implements ControlValueAccessor {
  protected readonly l = injectLabels();
  /** Choices shown in the list. */
  options = input<readonly MultiSelectOption[]>([]);
  /** Selected values. Two-way bindable with `[(value)]`. */
  value = model<string[]>([]);
  /** Accessible name of the field. */
  label = input.required<string>();
  /** Hint shown while nothing is typed or selected. */
  placeholder = input('');
  /** Lets users add a value that is not in the list. */
  creatable = input(false, { transform: booleanAttribute });
  /** Shows a button that removes every value. */
  clearable = input(false, { transform: booleanAttribute });
  /** Shows a loading message while options are fetched. */
  loading = input(false, { transform: booleanAttribute });
  /** Filters `options` by the typed text. Turn off when the server filters on `searchChange`. */
  filter = input(true, { transform: booleanAttribute });
  /** Disables the field. */
  disabled = input(false, { transform: booleanAttribute });

  /** Emits the typed text, for loading options from a server. */
  readonly searchChange = output<string>();

  protected readonly uid = `mui-ms-${++nextId}`;
  protected readonly query = signal('');
  protected readonly open = signal(false);
  protected readonly activeIndex = signal(0);
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _cva = useCva<string[]>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;
  /** Labels of picked options, kept so chips survive when async options change. */
  private readonly known = new Map<string, string>();

  protected readonly rows = computed<Row[]>(() => {
    const typed = this.query().trim();
    const q = typed.toLowerCase();
    const options = this.options();
    const rows: Row[] =
      this.filter() && q ? options.filter((o) => o.label.toLowerCase().includes(q)) : [...options];
    // Only scan for an exact match when a create row could be shown.
    const exists =
      this.creatable() &&
      !!typed &&
      (this.selectedSet().has(typed) || options.some((o) => o.label.toLowerCase() === q));
    if (this.creatable() && typed && !exists) {
      rows.push({ value: typed, label: `Add "${typed}"`, create: true });
    }
    return rows;
  });

  private readonly selectedSet = computed(() => new Set(this.value()));

  protected readonly chips = computed(() => {
    const selected = this.selectedSet();
    // Remember labels of picked options only, not of every option.
    if (selected.size) {
      for (const o of this.options()) if (selected.has(o.value)) this.known.set(o.value, o.label);
    }
    return this.value().map((v) => ({ value: v, label: this.known.get(v) ?? v }));
  });

  protected readonly listVisible = computed(
    () => this.open() && (this.rows().length > 0 || this.loading() || this.options().length > 0),
  );

  /**
   * Option height in px used for windowing. Lists longer than `virtualThreshold` render only the
   * options near the viewport (big-data support, H-P-5b5c62); every option is then this height.
   */
  optionHeight = input(44, { transform: numberAttribute });
  /** Option count above which the list is windowed. Set very high to disable. Default 200. */
  virtualThreshold = input(200, { transform: numberAttribute });

  private readonly listScrollTop = signal(0);
  /** Visible height of the list box in px (matches `max-height: 16rem`). */
  private static readonly VIEWPORT = 256;
  private static readonly OVERSCAN = 8;

  protected readonly isVirtual = computed(() => this.rows().length > this.virtualThreshold());

  protected readonly window = computed(
    () => {
      const total = this.rows().length;
      if (!this.isVirtual()) return { start: 0, end: total, before: 0, after: 0 };
      const h = this.optionHeight();
      const first = Math.floor(this.listScrollTop() / h);
      const start = Math.max(0, first - MultiSelect.OVERSCAN);
      const end = Math.min(
        total,
        first + Math.ceil(MultiSelect.VIEWPORT / h) + MultiSelect.OVERSCAN,
      );
      return { start, end, before: start * h, after: (total - end) * h };
    },
    { equal: (a, b) => a.start === b.start && a.end === b.end },
  );

  protected readonly renderedRows = computed(() =>
    this.isVirtual() ? this.rows().slice(this.window().start, this.window().end) : this.rows(),
  );

  protected onListScroll(event: Event): void {
    if (!this.isVirtual()) return;
    const h = this.optionHeight();
    // Snap to whole options so the signal only changes when a new option scrolls in.
    this.listScrollTop.set(Math.floor((event.currentTarget as HTMLElement).scrollTop / h) * h);
  }

  protected readonly activeId = computed(() =>
    this.listVisible() && this.rows()[this.activeIndex()]
      ? `${this.uid}-opt-${this.activeIndex()}`
      : null,
  );

  protected isSelected(value: string): boolean {
    return this.selectedSet().has(value);
  }

  protected openList(): void {
    if (!this.isDisabled()) this.open.set(true);
  }

  protected onInput(event: Event): void {
    const text = (event.currentTarget as HTMLInputElement).value;
    this.query.set(text);
    this.activeIndex.set(0);
    this.openList();
    this.searchChange.emit(text);
  }

  protected pick(row: Row): void {
    if (row.disabled || this.isDisabled()) return;
    if (row.create) {
      this.commit([...this.value(), row.value]);
      this.resetQuery();
      return;
    }
    this.commit(
      this.isSelected(row.value)
        ? this.value().filter((v) => v !== row.value)
        : [...this.value(), row.value],
    );
  }

  protected remove(value: string): void {
    if (this.isDisabled()) return;
    this.commit(this.value().filter((v) => v !== value));
    this.inputRef().nativeElement.focus();
  }

  protected clear(): void {
    if (this.isDisabled()) return;
    this.commit([]);
    this.resetQuery();
    this.inputRef().nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.isDisabled()) return;
    const count = this.rows().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.open()) {
          this.openList();
          return;
        }
        const step = event.key === 'ArrowDown' ? 1 : -1;
        // H-C-afbf26: clamp at the ends, like Combobox and Tree (listbox family policy: no wrap).
        this.activeIndex.update((i) => (count ? Math.max(0, Math.min(count - 1, i + step)) : 0));
        this.scrollActive();
        break;
      }
      case 'Enter': {
        const row = this.rows()[this.activeIndex()];
        if (this.open() && row) {
          event.preventDefault();
          this.pick(row);
        }
        break;
      }
      case ',': {
        const row = this.rows().find((r) => r.create);
        if (row) {
          event.preventDefault();
          this.pick(row);
        }
        break;
      }
      case 'Backspace': {
        const last = this.value().at(-1);
        if (!this.query() && last !== undefined) this.remove(last);
        break;
      }
      case 'Escape':
        if (this.open()) {
          event.stopPropagation();
          this.open.set(false);
        } else {
          this.resetQuery();
        }
        break;
    }
  }

  protected onFocusOut(event: FocusEvent): void {
    if (this.el.nativeElement.contains(event.relatedTarget as Node | null)) return;
    this.open.set(false);
    this._cva.onTouched();
  }

  private scrollActive(): void {
    if (this.isVirtual()) {
      // The active option may not be rendered: scroll the list by arithmetic, then it renders.
      const list = this.el.nativeElement.querySelector<HTMLElement>('.list');
      if (!list) return;
      const h = this.optionHeight();
      const top = this.activeIndex() * h;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (top + h > list.scrollTop + MultiSelect.VIEWPORT)
        list.scrollTop = top + h - MultiSelect.VIEWPORT;
      this.listScrollTop.set(Math.floor(list.scrollTop / h) * h);
      return;
    }
    this.el.nativeElement
      .querySelector(`#${this.uid}-opt-${this.activeIndex()}`)
      ?.scrollIntoView?.({ block: 'nearest' });
  }

  private resetQuery(): void {
    this.query.set('');
    this.inputRef().nativeElement.value = '';
    this.activeIndex.set(0);
    this.searchChange.emit('');
  }

  private commit(next: string[]): void {
    this.value.set(next);
    this._cva.onChange(next);
  }

  writeValue(v: string[] | null): void {
    this.value.set(v ?? []);
  }
  registerOnChange(fn: (v: string[]) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
