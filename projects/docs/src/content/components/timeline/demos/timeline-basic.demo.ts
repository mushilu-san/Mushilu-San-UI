import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Timeline, TimelineItem } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-timeline-basic-demo',
  imports: [Timeline, TimelineItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-timeline aria-label="History"
    ><mui-timeline-item time="May" heading="Created" /><mui-timeline-item
      time="June"
      heading="Released"
  /></mui-timeline>`,
})
export class TimelineBasicDemo {}
