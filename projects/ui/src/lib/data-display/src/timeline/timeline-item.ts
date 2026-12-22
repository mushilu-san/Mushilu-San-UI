import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  numberAttribute,
} from '@angular/core';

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
      @switch (headingLevel()) {
        @case (2) {
          <h2 class="heading" part="heading">{{ heading() }}</h2>
        }
        @case (3) {
          <h3 class="heading" part="heading">{{ heading() }}</h3>
        }
        @case (4) {
          <h4 class="heading" part="heading">{{ heading() }}</h4>
        }
        @case (5) {
          <h5 class="heading" part="heading">{{ heading() }}</h5>
        }
        @case (6) {
          <h6 class="heading" part="heading">{{ heading() }}</h6>
        }
        @default {
          <span class="heading" part="heading">{{ heading() }}</span>
        }
      }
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
  /** Renders the heading as an `h2`–`h6` so it appears in the document outline. Default: plain text. */
  headingLevel = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => {
      const n = numberAttribute(v, 0);
      return n >= 2 && n <= 6 ? n : undefined;
    },
  });
}
