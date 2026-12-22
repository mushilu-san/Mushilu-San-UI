import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

export type HeadingSize = 'h1' | 'h2' | 'h3' | 'h4';

/**
 * Heading — Typography's heading styles on a real `<h1>`–`<h6>` element, so the document outline
 * is correct in the HTML itself.
 *
 * Usage:
 *   <h2 muiHeading>Section title</h2>
 *   <h3 muiHeading size="h4">Smaller look, same outline level</h3>
 */
@Component({
  selector:
    'h1[muiHeading],h2[muiHeading],h3[muiHeading],h4[muiHeading],h5[muiHeading],h6[muiHeading]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  template: '<ng-content />',
  styleUrl: './heading.css',
  host: {
    '[attr.data-size]': 'size()',
    '[attr.part]': '"root"',
  },
})
export class Heading {
  /** Visual size. Defaults to the look that matches the element's own level. */
  size = input<HeadingSize | undefined>(undefined);
}
