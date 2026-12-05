import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DateRangePicker } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-date-range-picker-basic-demo',
  imports: [DateRangePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-date-range-picker aria-label="Stay" />`,
})
export class DateRangePickerBasicDemo {}
