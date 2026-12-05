import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Tree } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-tree-basic-demo',
  imports: [Tree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-tree label="Files" [nodes]="nodes" />`,
})
export class TreeBasicDemo {
  protected readonly nodes = [
    { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
    { id: 'readme', label: 'README.md' },
  ];
}
