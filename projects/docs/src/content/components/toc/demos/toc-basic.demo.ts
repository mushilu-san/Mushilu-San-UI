import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Toc } from '@mushilu-san/ui/navigation';

@Component({
  selector: 'docs-toc-basic-demo',
  imports: [Toc],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-toc [items]="items" collapsible />`,
})
export class TocBasicDemo {
  protected readonly items = [{ id: 'demo', text: 'Introduction', depth: 2 }];
}
