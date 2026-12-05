import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** List — vertical list of `mui-list-item` rows. */
@Component({
  selector: 'mui-list',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { role: 'list', '[attr.part]': '"root"' },
})
export class List {}
