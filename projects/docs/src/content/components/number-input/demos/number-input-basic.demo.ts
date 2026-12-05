import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NumberInput } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-number-input-basic-demo',
  imports: [NumberInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-number-input label="Quantity" [min]="0" [max]="10" />`,
})
export class NumberInputBasicDemo {}
