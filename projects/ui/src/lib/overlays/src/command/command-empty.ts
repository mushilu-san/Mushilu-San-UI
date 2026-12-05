import { ChangeDetectionStrategy, Component, ViewEncapsulation, inject } from '@angular/core';
import { COMMAND_CONTEXT } from './command';

@Component({
  selector: 'mui-command-empty',
  standalone: true,
  // A-13 (#726): the empty message lives inside the listbox, so it is a disabled option.
  // A bare <div> there fails aria-required-children.
  template: `
    <div
      class="mui-command-empty"
      part="empty"
      role="option"
      aria-disabled="true"
      aria-selected="false"
      aria-live="polite"
    >
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: contents;
      }
      .mui-command-empty {
        padding: var(--mui-space-6) var(--mui-space-4);
        text-align: center;
        font-family: var(--mui-font-sans);
        font-size: var(--mui-font-size-sm);
        color: var(--mui-color-text-muted);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[style.display]': 'shouldShow() ? "contents" : "none"',
  },
})
export class CommandEmpty {
  protected readonly ctx = inject(COMMAND_CONTEXT);

  protected shouldShow(): boolean {
    // Shown only when there is a search and no registered item matches it.
    // Contexts that do not track matches fall back to "search is non-empty".
    if (!this.ctx.search()) return false;
    return this.ctx.hasMatches ? !this.ctx.hasMatches() : true;
  }
}
