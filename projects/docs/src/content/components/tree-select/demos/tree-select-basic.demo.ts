import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TreeSelect } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-tree-select-basic-demo',
  imports: [TreeSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-tree-select label="File" [nodes]="nodes" />`,
})
export class TreeSelectBasicDemo {
  protected readonly nodes = [
    { id: 'src', label: 'src', children: [{ id: 'main', label: 'main.ts' }] },
    { id: 'readme', label: 'README.md' },
  ];
}
