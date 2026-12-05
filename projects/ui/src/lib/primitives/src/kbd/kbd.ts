import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Kbd — styles a keyboard key on the native `<kbd>` element. */
@Component({
  selector: 'kbd[muiKbd]',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './kbd.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class Kbd {}
