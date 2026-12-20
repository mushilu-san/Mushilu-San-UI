import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { injectLabels, lockScroll } from '@mushilu-san/ui';
import type { SheetSide, SheetSize } from './sheet.types';

let sheetUid = 0;

/**
 * Sheet — a side-sliding panel that slides in from any edge.
 * Built on the native `<dialog>` element for correct focus-trap + backdrop.
 *
 * Usage:
 *   <mui-sheet [(open)]="open" side="right" heading="Settings">
 *     …content…
 *   </mui-sheet>
 */
@Component({
  selector: 'mui-sheet',
  standalone: true,
  templateUrl: './sheet.html',
  styleUrl: './sheet.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class Sheet {
  protected readonly l = injectLabels();
  /** Whether the sheet is open. Two-way bindable with `[(open)]`. */
  open = model(false);
  /** Edge the sheet slides from: `start`, `end`, `top`, `bottom`, or the physical `left` and `right`. Default `right`. */
  side = input<SheetSide>('right');
  /** Size along the sheet's main axis: `sm`, `md`, `lg` or `full`. Default `md`. */
  size = input<SheetSize>('md');
  /** Heading text. Labels the sheet. */
  heading = input<string>();
  /** Closes the sheet when the backdrop is clicked. Default `true`. */
  closeOnBackdrop = input(true, { transform: booleanAttribute });
  /** Closes the sheet on Escape. Default `true`. */
  closeOnEscape = input(true, { transform: booleanAttribute });
  /** Shows the close button in the header. Default `true`. */
  showClose = input(true, { transform: booleanAttribute });

  /** Emits when the sheet opens. */
  readonly opened = output<void>();
  /** Emits when the sheet closes, however it was closed. */
  readonly closed = output<void>();

  protected readonly headingId = `mui-sheet-title-${sheetUid++}`;

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private wasOpen = false;
  private readonly doc = inject(DOCUMENT);
  private unlock: (() => void) | null = null;
  private readonly releaseOnDestroy = inject(DestroyRef).onDestroy(() => this.unlock?.());

  constructor() {
    effect(() => {
      const isOpen = this.open();
      const el = this.dialogRef()?.nativeElement;
      if (!el) return;

      if (isOpen && !this.wasOpen) {
        this.showNative(el);
        this.unlock = lockScroll(this.doc);
        this.opened.emit();
      } else if (!isOpen && this.wasOpen) {
        if (el.open) this.closeNative(el);
        this.unlock?.();
        this.unlock = null;
        this.closed.emit();
      }
      this.wasOpen = isOpen;
    });
  }

  protected onNativeClose(): void {
    if (this.open()) this.open.set(false);
  }

  protected onCancel(event: Event): void {
    if (!this.closeOnEscape()) event.preventDefault();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (this.closeOnBackdrop() && event.target === this.dialogRef()?.nativeElement) {
      this.open.set(false);
    }
  }

  /**
   * Chrome only honours `cancel.preventDefault()` once per user activation, so a second Escape
   * can still close the dialog. Cancelling the keydown itself blocks it reliably.
   */
  protected onEscapeKey(event: Event): void {
    if (this.closeOnEscape()) this.close();
    else event.preventDefault();
  }

  close(): void {
    this.open.set(false);
  }

  private showNative(el: HTMLDialogElement): void {
    try {
      el.showModal();
    } catch {
      el.setAttribute('open', '');
    }
  }

  private closeNative(el: HTMLDialogElement): void {
    try {
      el.close();
    } catch {
      el.removeAttribute('open');
    }
  }
}
