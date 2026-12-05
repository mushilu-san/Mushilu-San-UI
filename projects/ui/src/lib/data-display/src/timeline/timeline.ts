import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Timeline — ordered list of `mui-timeline-item` events. */
@Component({
  selector: 'mui-timeline',
  standalone: true,
  template: '<ng-content />',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { role: 'list', '[attr.part]': '"root"' },
})
export class Timeline {}
