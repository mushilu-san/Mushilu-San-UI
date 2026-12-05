import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageHeader } from '@mushilu-san/ui/layout';

@Component({
  selector: 'docs-page-header-basic-demo',
  imports: [PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-page-header level="2" heading="Members" description="People with access." />`,
})
export class PageHeaderBasicDemo {}
