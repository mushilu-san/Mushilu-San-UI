import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Heading } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-heading-basic-demo',
  imports: [Heading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h2 muiHeading>Section title</h2>
    <h3 muiHeading size="h4">Sub-section</h3>`,
})
export class HeadingBasicDemo {}
