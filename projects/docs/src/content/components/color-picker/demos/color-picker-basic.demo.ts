import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ColorPicker } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-color-picker-basic-demo',
  imports: [ColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-color-picker label="Color" />`,
})
export class ColorPickerBasicDemo {}
