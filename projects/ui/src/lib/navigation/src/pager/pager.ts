import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core';

/**
 * Pager — previous / next navigation landmark holding up to two `a[muiPagerLink]` items.
 *
 * Usage:
 *   <mui-pager label="Series navigation">
 *     <a muiPagerLink direction="previous" href="/p1" directionLabel="Previous">Part 1</a>
 *     <a muiPagerLink direction="next" routerLink="/p3" directionLabel="Next">Part 3</a>
 *   </mui-pager>
 */
@Component({
  selector: 'mui-pager',
  standalone: true,
  template: `<ng-content />
    <ng-content select="[slot=title]" />
    @if (status()) {
      <span class="status" part="status">{{ status() }}</span>
    }`,
  styleUrl: './pager.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    role: 'navigation',
    '[attr.aria-label]': 'label()',
    '[attr.part]': '"root"',
    '[attr.data-compact]': 'compact() ? "" : null',
  },
})
export class Pager {
  /** Accessible name of the navigation landmark (translate it). */
  label = input<string>('Pagination');
  /** Text shown between the links, e.g. "Part 2 of 5" (translate it). */
  status = input<string | undefined>(undefined);
  /** Single-row bar with arrow-only links; link titles stay available to screen readers. */
  compact = input(false, { transform: booleanAttribute });
}
