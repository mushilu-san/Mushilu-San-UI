import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  ViewEncapsulation,
  input,
  effect,
  numberAttribute,
  output,
  untracked,
} from '@angular/core';
import { injectLabels } from '@mushilu-san/ui';
import type { ToastVariant } from './toast.types';

@Component({
  selector: 'mui-toast',
  standalone: true,
  templateUrl: './toast.html',
  styleUrl: './toast.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.part]': '"root"',
    // Pause the auto-dismiss timer while the user is reading or interacting.
    '(mouseenter)': 'pause()',
    '(mouseleave)': 'resume()',
    '(focusin)': 'pause()',
    '(focusout)': 'resume()',
  },
})
export class Toast implements OnDestroy {
  protected readonly l = injectLabels();
  /** Meaning of the toast: `info`, `success`, `warning` or `danger`. Default `info`. */
  variant = input<ToastVariant>('info');
  /** Body text of the toast. */
  message = input<string>('');
  /** Optional short heading above the message. */
  heading = input<string>();
  /** ms before auto-dismiss; 0 disables the timer. */
  duration = input(5000, { transform: numberAttribute });

  /** Emits when the toast is dismissed, by timer or by the user. */
  readonly dismissed = output<void>();

  private timer: ReturnType<typeof setTimeout> | null = null;
  private remaining = 0;
  private startedAt = 0;

  private paused = false;

  /** H-B-361498: a changed `duration` restarts the countdown instead of being ignored after init. */
  private readonly durationEffect = effect(() => {
    const duration = this.duration();
    untracked(() => {
      this.clearTimer();
      this.remaining = duration;
      if (!this.paused) this.startTimer();
    });
  });

  ngOnDestroy(): void {
    this.clearTimer();
  }

  dismiss(): void {
    this.clearTimer();
    this.dismissed.emit();
  }

  @HostListener('keydown.escape')
  protected onEscape(): void {
    this.dismiss();
  }

  protected pause(): void {
    this.paused = true;
    if (this.timer === null) {
      return;
    }
    this.clearTimer();
    this.remaining -= performance.now() - this.startedAt;
  }

  protected resume(): void {
    this.paused = false;
    if (this.timer !== null || this.remaining <= 0) {
      return;
    }
    this.startTimer();
  }

  private startTimer(): void {
    if (this.remaining <= 0) {
      return;
    }
    this.startedAt = performance.now(); // monotonic: immune to wall-clock changes
    this.timer = setTimeout(() => this.dismiss(), this.remaining);
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
