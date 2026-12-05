import { ChangeDetectionStrategy, Component } from '@angular/core';
import { List, ListItem } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-list-basic-demo',
  imports: [List, ListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-list aria-label="Files"
    ><mui-list-item title="report.pdf" description="2 MB" /><mui-list-item
      title="notes.txt"
      description="4 KB"
  /></mui-list>`,
})
export class ListBasicDemo {}
