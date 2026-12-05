import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** One event on a `mui-timeline`. Extra detail goes in the content. */
@Component({
  selector: 'mui-timeline-item',
  standalone: true,
  template: `
    <span class="marker" part="marker" aria-hidden="true"></span>
    <div class="body" part="body">
      @if (time()) {
        <span class="time" part="time">{{ time() }}</span>
      }
      <span class="heading" part="heading">{{ heading() }}</span>
      <ng-content />
    </div>
  `,
  styleUrl: './timeline-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { role: 'listitem', '[attr.part]': '"root"' },
})
export class TimelineItem {
  /** What happened. */
  heading = input.required<string>();
  /** When it happened, already formatted. */
  time = input('');
}
