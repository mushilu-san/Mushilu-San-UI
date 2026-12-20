import { Directive, inject } from '@angular/core';
import { HOVER_CARD_CONTEXT } from './hover-card';

/**
 * [muiHoverCardTrigger] — attach to the element that triggers the hover card.
 * Works with any focusable element (links, buttons, spans with tabindex).
 */
@Directive({
  selector: '[muiHoverCardTrigger]',
  standalone: true,
  host: {
    '(mouseenter)': 'onMouseEnter()',
    '(mouseleave)': 'onMouseLeave()',
    '(focus)': 'onFocus()',
    '(blur)': 'onBlur()',
    '[attr.part]': '"trigger"',
  },
})
export class HoverCardTrigger {
  private readonly ctx = inject(HOVER_CARD_CONTEXT);

  onMouseEnter(): void {
    this.ctx.scheduleOpen();
  }
  onMouseLeave(): void {
    this.ctx.scheduleClose();
  }
  onFocus(): void {
    this.ctx.scheduleOpen();
  }
  onBlur(): void {
    this.ctx.scheduleClose();
  }
}
