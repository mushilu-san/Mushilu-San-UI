import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CodeBlock } from '@mushilu-san/ui/primitives';

@Component({
  selector: 'docs-code-block-basic-demo',
  imports: [CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div muiCodeBlock [innerHTML]="html"></div>`,
})
export class CodeBlockBasicDemo {
  protected readonly html = '<pre tabindex="0"><code>npm i @mushilu-san/ui</code></pre>';
}
