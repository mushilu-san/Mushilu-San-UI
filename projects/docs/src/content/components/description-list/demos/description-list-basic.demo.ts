import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DescriptionList } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-description-list-basic-demo',
  imports: [DescriptionList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-description-list [items]="items" />`,
})
export class DescriptionListBasicDemo {
  protected readonly items = [
    { term: 'Plan', description: 'Pro' },
    { term: 'Seats', description: 12 },
  ];
}
