import { Directive, HostListener, computed, inject } from '@angular/core';
import { POPOVER_CONTEXT } from './popover';

/**
 * Marks an element as the trigger for the enclosing `<mui-popover>`.
 * Sets `aria-expanded` and `aria-haspopup` automatically.
 *
 * Usage:
 *   <button muiPopoverTrigger>Open</button>
 */
@Directive({
  selector: '[muiPopoverTrigger]',
  standalone: true,
  host: {
    '[attr.aria-expanded]': 'isOpen() ? "true" : "false"',
    '[attr.aria-haspopup]': '"dialog"',
    '[attr.part]': '"trigger"',
  },
})
export class PopoverTrigger {
  private readonly ctx = inject(POPOVER_CONTEXT);
  protected readonly isOpen = computed(() => this.ctx.open());

  @HostListener('click')
  protected onClick(): void {
    // The trigger sits inside <mui-popover>, so the popover's own document:click handler
    // ignores this click. Not stopping propagation lets other overlays see it and close.
    this.ctx.toggle();
  }
}
