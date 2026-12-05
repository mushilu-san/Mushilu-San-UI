import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  InjectionToken,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  inject,
  input,
  model,
  output,
  runInInjectionContext,
  viewChild,
} from '@angular/core';
import { handleRovingFocus, resolveDirection } from '@mushilu-san/ui';
import { anchoredPanel, positionPanel } from '../positioning/anchored-panel';

export const DROPDOWN_MENU_CONTEXT = new InjectionToken<DropdownMenu>('DROPDOWN_MENU_CONTEXT');

/**
 * Dropdown Menu — a floating list of keyboard-navigable actions.
 * Apply `muiDropdownTrigger` to the trigger element inside.
 *
 * Usage:
 *   <mui-dropdown-menu>
 *     <button muiDropdownTrigger>Options</button>
 *     <mui-dropdown-item (itemClick)="edit()">Edit</mui-dropdown-item>
 *     <mui-dropdown-separator />
 *     <mui-dropdown-item color="danger" (itemClick)="delete()">Delete</mui-dropdown-item>
 *   </mui-dropdown-menu>
 */
@Component({
  selector: 'mui-dropdown-menu',
  standalone: true,
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.data-open]': 'open() ? "" : null',
    '[attr.part]': '"root"',
  },
  providers: [{ provide: DROPDOWN_MENU_CONTEXT, useExisting: DropdownMenu }],
})
export class DropdownMenu {
  /** Whether the menu is open. Two-way bindable with `[(open)]`. */
  open = model(false);
  /** Closes the menu on Escape and returns focus to the trigger. Default `true`. */
  closeOnEscape = input(true, { transform: booleanAttribute });
  /** Closes the menu after an item is chosen. Default `true`. */
  closeOnSelect = input(true, { transform: booleanAttribute });

  /** Emits when the menu opens. */
  readonly opened = output<void>();
  /** Emits when the menu closes, however it was closed. */
  readonly closed = output<void>();

  private readonly el = inject(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');
  private _triggerEl: HTMLElement | null = null;

  constructor() {
    // H-C-07cbc7: shared computePosition (4px viewport clamp), re-run on scroll/resize.
    anchoredPanel({
      open: this.open,
      panel: () => this.panelEl()?.nativeElement,
      place: (panel) => {
        const host = this.el.nativeElement as HTMLElement;
        const anchor = host.getBoundingClientRect();
        positionPanel(panel, anchor, 'bottom-start', {
          rtl: resolveDirection(host, this.doc) === 'rtl',
          gap: 4,
          origin: anchor,
        });
      },
    });
  }

  toggle(): void {
    const next = !this.open();
    if (next) {
      this._triggerEl = this.doc.activeElement as HTMLElement | null;
    }
    this.open.set(next);
    if (next) {
      this.opened.emit();
      // H-E-c091ef: the menu pattern moves focus onto the first enabled item on open.
      runInInjectionContext(this.injector, () => {
        afterNextRender(() => {
          const host = this.el.nativeElement as HTMLElement;
          host.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
        });
      });
    } else {
      this.closed.emit();
    }
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  /** Called by DropdownItem on selection. */
  onItemSelected(): void {
    if (!this.closeOnSelect()) return;
    const wasOpen = this.open();
    this.close();
    // The focused item is removed with the panel, so hand focus back to the trigger.
    if (wasOpen) this._triggerEl?.focus();
  }

  /** Arrow-key / Home / End / Escape / Tab navigation across items. */
  @HostListener('keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (!this.open()) return;
    const host = this.el.nativeElement as HTMLElement;
    // Query enabled menu items at runtime — avoids circular contentChildren import
    const items = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([aria-disabled="true"])'),
    );
    if (!items.length) return;

    const rtl = resolveDirection(host) === 'rtl';
    if (!handleRovingFocus(event, items as HTMLElement[], this.doc.activeElement, { rtl })) {
      switch (event.key) {
        case 'Escape':
          if (this.closeOnEscape()) {
            event.preventDefault();
            this.close();
            // H-E-c091ef: display:none on close force-blurs any focused item, so
            // the trigger captured at open time must be re-focused explicitly.
            this._triggerEl?.focus();
          }
          break;
        case 'Tab':
          this.close();
          break;
      }
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    if (!(this.el.nativeElement as HTMLElement).contains(event.target as Node)) {
      this.close();
    }
  }
}
