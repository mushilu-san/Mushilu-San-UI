import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { resolveDirection } from '@mushilu-san/ui';
import { CAROUSEL_CONTEXT, CarouselContext } from './carousel-context';

@Component({
  selector: 'mui-carousel',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './carousel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: CAROUSEL_CONTEXT,
      useExisting: forwardRef(() => Carousel),
    },
  ],
  host: {
    role: 'region',
    '[attr.aria-label]': 'label()',
    '[attr.aria-roledescription]': '"carousel"',
    '[attr.part]': '"root"',
    '(keydown)': 'onKeydown($event)',
    // Auto-play pauses while the user is pointing at or focused inside the carousel (WCAG 2.2.2).
    '(mouseenter)': '_paused.set(true)',
    '(mouseleave)': '_paused.set(false)',
    '(focusin)': '_paused.set(true)',
    '(focusout)': '_paused.set(false)',
  },
})
export class Carousel implements CarouselContext {
  /** Index of the visible slide, starting at 0. Two-way bindable with `[(active)]`. */
  active = model(0);
  /** Wraps from the last slide to the first and back. Default `false`. */
  loop = input(false, { transform: booleanAttribute });
  /** Advances to the next slide every N milliseconds. `0` turns auto-play off. Default `0`. */
  autoPlay = input(0, { transform: numberAttribute });
  /** Accessible name of the carousel region. Default `Carousel`. */
  label = input('Carousel');

  /** Live items in registration order; an item's slide index is its position here. */
  private _itemList: object[] = [];
  private readonly _itemSet = new Set<object>();
  /** Bumped on every register/unregister; the list itself is mutated in place to avoid O(n²) copying. */
  private readonly _version = signal(0);
  /** Item → slide index, rebuilt once per change instead of an O(n) indexOf per slide. */
  private readonly _indexMap = computed(() => {
    this._version();
    return new Map(this._itemList.map((item, i) => [item, i] as const));
  });
  private readonly _count = computed(() => this._indexMap().size);
  readonly count = this._count;

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly _paused = signal(false);

  constructor() {
    // Clamp active index whenever item count decreases (B-8).
    effect(() => {
      const n = this._count();
      if (n > 0 && this.active() >= n) {
        this.active.set(n - 1);
      }
    });

    // (Re)start auto-play whenever the interval changes or pause flips (H-B-3d9b82).
    effect((onCleanup) => {
      const ms = this.autoPlay();
      if (ms <= 0 || this._paused()) return;
      const timer = setInterval(() => this.next(), ms);
      onCleanup(() => clearInterval(timer));
    });
  }

  /** Called by CarouselItem on ngOnInit. */
  registerItem(item: object): void {
    if (this._itemSet.has(item)) return;
    this._itemSet.add(item);
    this._itemList.push(item);
    this._version.update((v) => v + 1);
  }

  /** Called by CarouselItem on ngOnDestroy; later items shift down so indices stay contiguous. */
  unregisterItem(item: object): void {
    if (!this._itemSet.delete(item)) return;
    const i = this._itemList.indexOf(item);
    this._itemList.splice(i, 1);
    this._version.update((v) => v + 1);
  }

  /** Current slide index of a registered item, or -1. */
  indexOf(item: object): number {
    return this._indexMap().get(item) ?? -1;
  }

  /** ArrowRight = next in LTR, prev in RTL (H-A-e64f76). */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const rtl = resolveDirection(this.el.nativeElement) === 'rtl';
    const forward = rtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight';
    if (forward) this.next();
    else this.prev();
  }

  next(): void {
    const n = this._count();
    if (n === 0) return;
    this.active.update((i) => {
      if (i < n - 1) return i + 1;
      return this.loop() ? 0 : i;
    });
  }

  prev(): void {
    const n = this._count();
    if (n === 0) return;
    this.active.update((i) => {
      if (i > 0) return i - 1;
      return this.loop() ? n - 1 : i;
    });
  }

  goTo(idx: number): void {
    const n = this._count();
    if (idx >= 0 && idx < n) this.active.set(idx);
  }
}
