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
import { lockScroll } from '@mushilu-san/ui';
import type { DialogSize } from './dialog.types';

let dialogUid = 0;

@Component({
  selector: 'mui-dialog',
  standalone: true,
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.part]': '"root"',
  },
})
export class Dialog {
  /** Two-way open state. */
  open = model(false);
  /** Bold heading; wires up aria-labelledby when present. */
  heading = input<string>();
  /** Accessible name when there is no visible `heading`. Ignored when `heading` is set. */
  ariaLabel = input<string>();
  /** Accessible name of the built-in close button. Translate it for non-English pages. */
  closeLabel = input('Close dialog');
  /** Hides the built-in close button, for dialogs that project their own. */
  hideCloseButton = input(false, { transform: booleanAttribute });
  /** Width of the dialog: `sm`, `md` or `lg`. Default `md`. */
  size = input<DialogSize>('md');
  /** Closes the dialog when the backdrop is clicked. Default `true`. */
  closeOnBackdrop = input(true, { transform: booleanAttribute });
  /** Closes the dialog on Escape. Default `true`. */
  closeOnEscape = input(true, { transform: booleanAttribute });

  /** Emits when the dialog opens. */
  readonly opened = output<void>();
  /** Emits when the dialog closes, however it was closed. */
  readonly closed = output<void>();

  protected readonly headingId = `mui-dialog-title-${dialogUid++}`;

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private wasOpen = false;
  private readonly doc = inject(DOCUMENT);
  private unlock: (() => void) | null = null;
  private readonly releaseOnDestroy = inject(DestroyRef).onDestroy(() => this.unlock?.());

  constructor() {
    effect(() => {
      const isOpen = this.open();
      const el = this.dialogRef()?.nativeElement;
      // View not ready yet — wait for the query to resolve (keep wasOpen).
      if (!el) {
        return;
      }
      if (isOpen && !this.wasOpen) {
        this.showNative(el);
        this.unlock = lockScroll(this.doc);
        this.opened.emit();
      } else if (!isOpen && this.wasOpen) {
        if (el.open) {
          this.closeNative(el);
        }
        this.unlock?.();
        this.unlock = null;
        this.closed.emit();
      }
      this.wasOpen = isOpen;
    });
  }

  /** Native <dialog> fires `close` on Escape and on programmatic close — sync state. */
  protected onNativeClose(): void {
    if (this.open()) {
      this.open.set(false);
    }
  }

  /** Native <dialog> fires `cancel` on Escape before closing. */
  protected onCancel(event: Event): void {
    if (!this.closeOnEscape()) {
      event.preventDefault();
    }
  }

  /** A click directly on the <dialog> element is a backdrop click. */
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
    if (!this.closeOnEscape()) event.preventDefault();
  }

  close(): void {
    this.open.set(false);
  }

  // jsdom (and very old browsers) lack working showModal/close — fall back to
  // toggling the `open` attribute so the component stays testable.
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
