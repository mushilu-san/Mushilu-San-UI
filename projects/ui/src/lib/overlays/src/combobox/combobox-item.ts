import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { COMBOBOX_CONTEXT } from './combobox';

@Component({
  selector: 'mui-combobox-item',
  standalone: true,
  template: `
    <button
      type="button"
      class="mui-combobox-item__btn"
      part="item"
      role="option"
      [attr.aria-selected]="isSelected()"
      [attr.aria-disabled]="disabled() || null"
      [attr.tabindex]="disabled() ? -1 : 0"
      (click)="onSelect()"
    >
      @if (isSelected()) {
        <svg
          class="mui-combobox-item__check"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="M2 8l4 4 8-8" />
        </svg>
      } @else {
        <span class="mui-combobox-item__check-placeholder"></span>
      }
      <ng-content />
    </button>
  `,
  styleUrl: './combobox-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[style.display]': 'isHidden() ? "none" : "contents"',
    '[attr.part]': '"item-root"',
  },
})
export class ComboboxItem implements OnInit {
  /** Value this option represents. Written to the combobox's `value` model when chosen. */
  value = input.required<string>();
  /** Disables this option. It cannot be chosen. */
  disabled = input(false, { transform: booleanAttribute });

  protected readonly ctx = inject(COMBOBOX_CONTEXT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  /** The item's visible text, read from the projected content once rendered. */
  private readonly text = signal('');
  protected readonly label = computed(() => this.text() || this.value());

  protected readonly isSelected = computed(() =>
    this.ctx.value ? this.ctx.value() === this.value() : this.ctx.selectedLabel() === this.value(),
  );
  protected readonly isHidden = computed(() => {
    const q = this.ctx.search().toLowerCase().trim();
    if (!q) return false;
    return !(this.value().toLowerCase().includes(q) || this.label().toLowerCase().includes(q));
  });

  constructor() {
    afterNextRender(() => this.text.set((this.host.nativeElement.textContent ?? '').trim()));
  }

  ngOnInit(): void {
    const unregister = this.ctx.registerLabel?.(this.value(), this.label);
    if (unregister) this.destroyRef.onDestroy(unregister);
  }

  protected onSelect(): void {
    if (this.disabled()) return;
    this.ctx.selectItem(this.value(), this.label());
  }
}
