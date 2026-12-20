import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  runInInjectionContext,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { injectLabels, resolveDirection, useCva } from '@mushilu-san/ui';

let nextId = 0;

function norm(d: Date): Date {
  const n = new Date(d);
  n.setHours(0, 0, 0, 0);
  return n;
}

/** Add whole months, clamping the day (Mar 31 + -1 month = Feb 28/29, not Mar 3). */
function addMonths(d: Date, months: number): Date {
  const day = d.getDate();
  const result = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

interface CalDay {
  date: Date;
  time: number;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isDisabled: boolean;
}

@Component({
  selector: 'mui-calendar',
  standalone: true,
  templateUrl: './calendar.html',
  styleUrl: './calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => Calendar),
      multi: true,
    },
  ],
  host: { '[attr.part]': '"root"' },
})
export class Calendar implements ControlValueAccessor {
  protected readonly l = injectLabels();
  /** Earliest selectable date. Days before it are disabled. */
  minDate = input<Date | null>(null);
  /** Latest selectable date. Days after it are disabled. */
  maxDate = input<Date | null>(null);
  /** BCP 47 locale used for month and weekday names. Default `en-US`. */
  locale = input('en-US');
  /**
   * First day of the week, 0 = Sunday … 6 = Saturday. Default: derived from `locale`
   * (`Intl.Locale` week info), falling back to Sunday.
   */
  firstDayOfWeek = input<number | null, unknown>(null, {
    transform: (v: unknown): number | null => {
      if (v === null || v === undefined || v === '') return null;
      const n = Number(v);
      return Number.isInteger(n) ? ((n % 7) + 7) % 7 : null;
    },
  });
  /** Disables the whole calendar. */
  disabled = input(false, { transform: booleanAttribute });
  /** Selected date, or `null` when none is chosen. Two-way bindable with `[(value)]`. */
  value = model<Date | null>(null);

  protected readonly uid = `cal-${++nextId}`;

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  private readonly _today = norm(new Date());

  private readonly _cva = useCva<Date | null>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;

  /* ── Linked signals for navigation state ───────────────── */

  /** H-A-28b43b: the date the grid starts on / keeps its tab stop on, always inside [minDate, maxDate]. */
  private readonly _anchor = computed(() => {
    const v = this.value();
    return this.clampToRange(v ? norm(v) : this._today);
  });

  protected readonly viewMonth = linkedSignal<number>(() => this._anchor().getMonth());

  protected readonly viewYear = linkedSignal<number>(() => this._anchor().getFullYear());

  protected readonly focusedDate = linkedSignal<Date>(() => this._anchor());

  /** 0 = Sunday … 6 = Saturday. */
  protected readonly weekStart = computed(() => {
    const explicit = this.firstDayOfWeek();
    if (explicit !== null) return explicit;
    try {
      const loc = new Intl.Locale(this.locale()) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number };
        weekInfo?: { firstDay: number };
      };
      const first = (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay; // 1 = Monday … 7 = Sunday
      return first === undefined ? 0 : first % 7;
    } catch {
      return 0;
    }
  });

  private clampToRange(d: Date): Date {
    const minRaw = this.minDate();
    const maxRaw = this.maxDate();
    const min = minRaw ? norm(minRaw) : null;
    const max = maxRaw ? norm(maxRaw) : null;
    if (min && d.getTime() < min.getTime()) return min;
    if (max && d.getTime() > max.getTime()) return max;
    return d;
  }

  /** H-A-28b43b: prev/next are inert when the whole target month is outside the allowed range. */
  protected readonly prevBlocked = computed(() => {
    const minRaw = this.minDate();
    if (!minRaw) return false;
    return new Date(this.viewYear(), this.viewMonth(), 0).getTime() < norm(minRaw).getTime();
  });
  protected readonly nextBlocked = computed(() => {
    const maxRaw = this.maxDate();
    if (!maxRaw) return false;
    return new Date(this.viewYear(), this.viewMonth() + 1, 1).getTime() > norm(maxRaw).getTime();
  });

  /* ── Display computations ───────────────────────────────── */

  /** P-1: formatters memoized per locale — recomputed only when locale() changes. */
  private readonly _fmt = computed(() => ({
    monthYear: new Intl.DateTimeFormat(this.locale(), { month: 'long', year: 'numeric' }),
    weekdayShort: new Intl.DateTimeFormat(this.locale(), { weekday: 'short' }),
    weekdayLong: new Intl.DateTimeFormat(this.locale(), { weekday: 'long' }),
    dayLabel: new Intl.DateTimeFormat(this.locale(), {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
  }));

  protected readonly selectedTime = computed(() => {
    const v = this.value();
    return v ? norm(v).getTime() : -1;
  });

  protected readonly focusedTime = computed(() => this.focusedDate().getTime());

  protected readonly monthLabel = computed(() =>
    this._fmt().monthYear.format(new Date(this.viewYear(), this.viewMonth(), 1)),
  );

  protected readonly prevMonthLabel = computed(() => {
    let m = this.viewMonth() - 1,
      y = this.viewYear();
    if (m < 0) {
      m = 11;
      y--;
    }
    return this._fmt().monthYear.format(new Date(y, m, 1));
  });

  protected readonly nextMonthLabel = computed(() => {
    let m = this.viewMonth() + 1,
      y = this.viewYear();
    if (m > 11) {
      m = 0;
      y++;
    }
    return this._fmt().monthYear.format(new Date(y, m, 1));
  });

  protected readonly weekDayNames = computed(() => {
    const { weekdayShort, weekdayLong } = this._fmt();
    const start = this.weekStart();
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(2024, 0, 7 + ((i + start) % 7)); // Jan 7, 2024 is a Sunday
      return { short: weekdayShort.format(date), long: weekdayLong.format(date) };
    });
    // H-B-87444b: shorten to 2 characters only when that keeps the seven names distinct
    // (en: "Su", "Mo"…). Scripts such as Hebrew/Arabic share a prefix, so keep the full short name.
    const trimmed = days.map((d) => d.short.slice(0, 2));
    return new Set(trimmed).size === 7
      ? days.map((d, i) => ({ short: trimmed[i] ?? d.short, long: d.long }))
      : days;
  });

  protected readonly weeks = computed((): CalDay[][] => {
    const month = this.viewMonth();
    const year = this.viewYear();
    const minRaw = this.minDate();
    const maxRaw = this.maxDate();
    const min = minRaw ? norm(minRaw) : null;
    const max = maxRaw ? norm(maxRaw) : null;
    const todayTime = this._today.getTime();

    const firstOfMonth = new Date(year, month, 1);
    const start = new Date(firstOfMonth);
    start.setDate(start.getDate() - ((start.getDay() - this.weekStart() + 7) % 7)); // rewind to week start

    const weeks: CalDay[][] = [];
    const cursor = new Date(start);

    for (let w = 0; w < 6; w++) {
      const week: CalDay[] = [];
      for (let d = 0; d < 7; d++) {
        const date = norm(cursor);
        const isDisabled =
          (min != null && date.getTime() < min.getTime()) ||
          (max != null && date.getTime() > max.getTime()) ||
          date.getMonth() !== month; // outside month — not interactive
        week.push({
          date,
          time: date.getTime(),
          day: date.getDate(),
          isCurrentMonth: date.getMonth() === month,
          isToday: date.getTime() === todayTime,
          isDisabled,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks;
  });

  /* ── Navigation ─────────────────────────────────────────── */

  protected prevMonth(): void {
    if (this.isDisabled() || this.prevBlocked()) return;
    let m = this.viewMonth() - 1,
      y = this.viewYear();
    if (m < 0) {
      m = 11;
      y--;
    }
    this.setView(y, m);
  }

  protected nextMonth(): void {
    if (this.isDisabled() || this.nextBlocked()) return;
    let m = this.viewMonth() + 1,
      y = this.viewYear();
    if (m > 11) {
      m = 0;
      y++;
    }
    this.setView(y, m);
  }

  /** Show a month and keep the roving tab stop on a day inside it (same day-of-month, clamped). */
  private setView(year: number, month: number): void {
    this.viewMonth.set(month);
    this.viewYear.set(year);
    const lastDay = new Date(year, month + 1, 0).getDate();
    this.focusedDate.set(new Date(year, month, Math.min(this.focusedDate().getDate(), lastDay)));
  }

  /* ── Day interaction ────────────────────────────────────── */

  protected onDayClick(day: CalDay): void {
    if (day.isDisabled || this.isDisabled()) return;
    this.commit(day.date);
  }

  protected onDayKeydown(event: KeyboardEvent, day: CalDay): void {
    if (this.isDisabled()) return;
    let next = new Date(this.focusedDate());

    const rtl = resolveDirection(this.el.nativeElement) === 'rtl';
    switch (event.key) {
      case 'ArrowRight':
        next.setDate(next.getDate() + (rtl ? -1 : 1));
        break;
      case 'ArrowLeft':
        next.setDate(next.getDate() + (rtl ? 1 : -1));
        break;
      case 'ArrowDown':
        next.setDate(next.getDate() + 7);
        break;
      case 'ArrowUp':
        next.setDate(next.getDate() - 7);
        break;
      case 'Home':
        next.setDate(next.getDate() - ((next.getDay() - this.weekStart() + 7) % 7));
        break;
      case 'End':
        next.setDate(next.getDate() + (6 - ((next.getDay() - this.weekStart() + 7) % 7)));
        break;
      case 'PageUp':
        next = addMonths(next, -1);
        break;
      case 'PageDown':
        next = addMonths(next, 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!day.isDisabled) this.onDayClick(day);
        return;
      default:
        return;
    }

    event.preventDefault();
    next = this.clampToRange(norm(next));
    if (next.getMonth() !== this.viewMonth() || next.getFullYear() !== this.viewYear()) {
      this.viewMonth.set(next.getMonth());
      this.viewYear.set(next.getFullYear());
    }
    this.focusedDate.set(next);

    runInInjectionContext(this.injector, () => {
      afterNextRender(() => {
        (this.el.nativeElement as HTMLElement)
          .querySelector<HTMLElement>('button.cal-day[tabindex="0"]')
          ?.focus();
      });
    });
  }

  protected formatDayLabel(date: Date): string {
    return this._fmt().dayLabel.format(date);
  }

  /* ── CVA ────────────────────────────────────────────────── */

  protected onBlur(): void {
    this._cva.onTouched();
  }

  private commit(date: Date): void {
    const n = norm(date);
    this.value.set(n);
    this._cva.onChange(n);
    this._cva.onTouched();
  }

  writeValue(v: Date | null): void {
    this.value.set(v ? norm(v) : null);
  }
  registerOnChange(fn: (v: Date | null) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
