import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MultiSelect } from '@mushilu-san/ui/forms';

@Component({
  selector: 'docs-multi-select-basic-demo',
  imports: [MultiSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-multi-select
    label="Countries"
    placeholder="Pick countries"
    [options]="options"
    clearable
  />`,
})
export class MultiSelectBasicDemo {
  protected readonly options = [
    { value: 'il', label: 'Israel' },
    { value: 'it', label: 'Italy' },
    { value: 'fr', label: 'France' },
  ];
}
