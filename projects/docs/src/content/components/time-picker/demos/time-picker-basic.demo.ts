import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TimePicker } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-time-picker-basic-demo',
  imports: [TimePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-time-picker label="Start time" minuteStep="15" />`,
})
export class TimePickerBasicDemo {}
