import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Meta } from '@mushilu-san/ui/primitives';

@Component({
  selector: 'docs-meta-basic-demo',
  imports: [Meta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-meta><span>4 May</span><span>5 min read</span></mui-meta>`,
})
export class MetaBasicDemo {}
