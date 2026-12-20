import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { lockScroll } from '@mushilu-san/ui';

let alertDialogUid = 0;

/**
 * AlertDialog — a blocking confirmation modal that prevents backdrop-click dismissal.
 * Focus moves to the cancel / safe button on open (per ARIA best practice for
 * destructive confirmations).
 *
 * Usage:
 *   <mui-alert-dialog [(open)]="isOpen" heading="Delete item?"
 *                     confirmLabel="Delete" cancelLabel="Cancel"
 *                     (confirmed)="onDelete()" (cancelled)="isOpen=false">
 *     This action cannot be undone.
 *   </mui-alert-dialog>
 */
@Component({
  selector: 'mui-alert-dialog',
  standalone: true,
  templateUrl: './alert-dialog.html',
  styleUrl: './alert-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class AlertDialog {
  /** Whether the dialog is open. Two-way bindable with `[(open)]`. */
  open = model(false);
  /** Question the user is asked. Labels the dialog. */
  heading = input.required<string>();
  /** Text of the confirm button. Default `Confirm`. */
  confirmLabel = input('Confirm');
  /** Text of the cancel button. Default `Cancel`. */
  cancelLabel = input('Cancel');
  /** Set to true for destructive actions — styles confirm button in danger color. */
  destructive = input(false, { transform: booleanAttribute });

  /** Emits when the user chooses the confirm button. */
  readonly confirmed = output<void>();
  /** Emits when the user chooses the cancel button. */
  readonly cancelled = output<void>();

  protected readonly titleId = `mui-alert-title-${alertDialogUid++}`;
  protected readonly descId = `mui-alert-desc-${alertDialogUid}`;

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  private readonly cancelRef = viewChild<ElementRef<HTMLButtonElement>>('cancelBtn');
  private wasOpen = false;
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);
  private unlock: (() => void) | null = null;
  private readonly releaseOnDestroy = inject(DestroyRef).onDestroy(() => this.unlock?.());

  constructor() {
    effect(() => {
      const isOpen = this.open();
      const el = this.dialogRef()?.nativeElement;
      if (!el) return;

      if (isOpen && !this.wasOpen) {
        try {
          el.showModal();
        } catch {
          el.setAttribute('open', '');
        }
        this.unlock = lockScroll(this.doc);
        // Focus cancel button (safe default for destructive confirmations)
        afterNextRender(() => this.cancelRef()?.nativeElement?.focus(), {
          injector: this.injector,
        });
      } else if (!isOpen && this.wasOpen) {
        try {
          el.close();
        } catch {
          el.removeAttribute('open');
        }
        this.unlock?.();
        this.unlock = null;
      }
      this.wasOpen = isOpen;
    });
  }

  protected onNativeClose(): void {
    if (this.open()) this.open.set(false);
  }

  /**
   * Escape is intentionally prevented — AlertDialog must be explicitly dismissed.
   * NOTE: conflicts with the "Escape closes overlays" rule and the APG alertdialog pattern;
   * kept pending a human decision (#809).
   */
  protected onCancel(event: Event): void {
    event.preventDefault();
  }

  protected confirm(): void {
    this.open.set(false);
    this.confirmed.emit();
  }

  protected cancel(): void {
    this.open.set(false);
    this.cancelled.emit();
  }
}
