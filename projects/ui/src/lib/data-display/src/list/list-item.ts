import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * One row of a `mui-list`. Project `[muiListStart]` and `[muiListEnd]` for icons or actions.
 */
@Component({
  selector: 'mui-list-item',
  standalone: true,
  template: `
    <ng-content select="[muiListStart]" />
    <span class="text">
      <span class="title" part="title">{{ title() }}</span>
      @if (description()) {
        <span class="description" part="description">{{ description() }}</span>
      }
      <ng-content />
    </span>
    <ng-content select="[muiListEnd]" />
  `,
  styleUrl: './list-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { role: 'listitem', '[attr.part]': '"root"' },
})
export class ListItem {
  /** Main line of the row. */
  title = input.required<string>();
  /** Secondary line. */
  description = input('');
}
