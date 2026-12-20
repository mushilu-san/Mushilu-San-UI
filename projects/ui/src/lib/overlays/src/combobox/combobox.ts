import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  InjectionToken,
  Injector,
  Signal,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  runInInjectionContext,
  signal,
  viewChild,
} from '@angular/core';
import { injectLabels } from '@mushilu-san/ui';

export interface ComboboxContext {
  readonly open: Signal<boolean>;
  readonly search: Signal<string>;
  readonly selectedLabel: Signal<string>;
  /** The chosen value. Optional for custom contexts; items fall back to `selectedLabel`. */
  readonly value?: Signal<string>;
  /** Items report their visible text so the trigger can show it. Returns an unregister fn. */
  registerLabel?(value: string, label: Signal<string>): () => void;
  setSearch(value: string): void;
  selectItem(value: string, label: string): void;
  close(): void;
}

export const COMBOBOX_CONTEXT = new InjectionToken<ComboboxContext>('COMBOBOX_CONTEXT');

/**
 * Combobox — a trigger input that opens a searchable Command dropdown.
 *
 * Usage:
 *   <mui-combobox [(value)]="selected" placeholder="Select framework…">
 *     <mui-combobox-item value="angular">Angular</mui-combobox-item>
 *     <mui-combobox-item value="react">React</mui-combobox-item>
 *     <mui-combobox-item value="vue">Vue</mui-combobox-item>
 *   </mui-combobox>
 */
@Component({
  selector: 'mui-combobox',
  standalone: true,
  templateUrl: './combobox.html',
  styleUrl: './combobox.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: COMBOBOX_CONTEXT,
      useFactory: (self: Combobox) => ({
        open: self.open,
        search: self.search,
        selectedLabel: self.selectedLabel,
        value: self.value,
        registerLabel: (v: string, label: Signal<string>) => self.registerLabel(v, label),
        setSearch: (v: string) => self.search.set(v),
        selectItem: (v: string, label: string) => self.onSelect(v, label),
        close: () => self.open.set(false),
      }),
      deps: [Combobox],
    },
  ],
  host: {
    '[attr.part]': '"root"',
    style: 'position:relative;display:inline-block;',
  },
})
export class Combobox {
  protected readonly l = injectLabels();
  /** Value of the chosen item. Two-way bindable with `[(value)]`. */
  value = model('');
  /** Text shown in the trigger when nothing is chosen. Default `Select…`. */
  placeholder = input('Select…');
  /** Disables the trigger. */
  disabled = input(false, { transform: booleanAttribute });

  /** Emits when the panel opens. */
  readonly opened = output<void>();
  /** Emits when the panel closes. */
  readonly closed = output<void>();

  protected readonly open = signal(false);
  protected readonly search = signal('');

  /** Visible text reported by each item, keyed by item value. */
  // Mutable map + version counter: copying the map per item made mounting N items O(N²).
  private readonly labels = new Map<string, Signal<string>>();
  private readonly labelsVersion = signal(0);
  /** Label of the last item chosen by the user; used until that item reports its own text. */
  private readonly chosenLabel = signal('');

  /** Text shown in the trigger: the chosen item's text, derived from `value` so external writes work. */
  protected readonly selectedLabel = computed(() => {
    const v = this.value();
    if (!v) return '';
    this.labelsVersion();
    return this.labels.get(v)?.() || this.chosenLabel() || v;
  });

  private readonly injector = inject(Injector);
  private readonly el = inject(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerButton');

  constructor() {
    // H-E-93d6a6: the panel's own `(keydown)="$event.stopPropagation()"` (see
    // combobox.html) halts bubbling before it ever reaches a bubble-phase
    // `document:keydown.escape` HostListener, so Escape pressed inside the panel/search
    // input would never be observed here. A capture-phase listener runs on the way
    // *down* to the target, before that stopPropagation() call (which only takes effect
    // during the later bubble phase) and before the search input's own local
    // (keydown.escape) binding — so it reliably sees the key while `open()` is still true.
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') this.onEscape(event);
    };
    this.doc.addEventListener('keydown', handleKeydown, { capture: true });
    this.destroyRef.onDestroy(() => {
      this.doc.removeEventListener('keydown', handleKeydown, { capture: true });
    });
  }

  protected toggle(): void {
    if (this.disabled()) return;
    this.open.update((v) => !v);
    if (this.open()) {
      this.search.set('');
      this.opened.emit();
      // H-E-beee38: focus the search input once the panel has rendered.
      runInInjectionContext(this.injector, () => {
        afterNextRender(() => {
          this.searchInputRef()?.nativeElement.focus();
        });
      });
    }
  }

  protected registerLabel(val: string, label: Signal<string>): () => void {
    this.labels.set(val, label);
    this.labelsVersion.update((v) => v + 1);
    return () => {
      if (this.labels.get(val) === label) {
        this.labels.delete(val);
        this.labelsVersion.update((v) => v + 1);
      }
    };
  }

  protected onSelect(val: string, label: string): void {
    this.value.set(val);
    this.chosenLabel.set(label);
    this.open.set(false);
    this.search.set('');
    this.closed.emit();
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (this.open() && !(this.el.nativeElement as HTMLElement).contains(target)) {
      this.open.set(false);
      this.closed.emit();
    }
  }

  /** ArrowDown/ArrowUp move focus between the search field and the visible, enabled options. */
  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const host = this.el.nativeElement as HTMLElement;
    const search = this.searchInputRef()?.nativeElement;
    const options = Array.from(
      host.querySelectorAll<HTMLElement>('.mui-combobox-item__btn:not([aria-disabled="true"])'),
    ).filter((b) => b.closest<HTMLElement>('mui-combobox-item')?.style.display !== 'none');
    const stops = search ? [search, ...options] : options;
    if (!stops.length) return;
    event.preventDefault();
    const idx = stops.indexOf(this.doc.activeElement as HTMLElement);
    const next = event.key === 'ArrowDown' ? idx + 1 : idx - 1;
    stops[Math.max(0, Math.min(stops.length - 1, next))]?.focus();
  }

  protected onEscape(event: Event): void {
    // Only react to an Escape that originated inside this combobox instance — this
    // listener is registered once per instance on the shared document (see constructor).
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (!(this.el.nativeElement as HTMLElement).contains(target)) return;

    if (this.open()) {
      this.open.set(false);
      this.closed.emit();
    }
    // H-E-93d6a6: display:none on close force-blurs the search input, so the
    // trigger button must be re-focused explicitly, matching DropdownMenu's Escape handling.
    const trigger = this.triggerRef();
    if (!trigger) return;
    trigger.nativeElement.focus();
  }
}
