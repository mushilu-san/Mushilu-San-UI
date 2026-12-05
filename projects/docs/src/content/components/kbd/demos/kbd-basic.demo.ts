import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Kbd } from '@mushilu-san/ui/primitives';

@Component({
  selector: 'docs-kbd-basic-demo',
  imports: [Kbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Press <kbd muiKbd>Ctrl</kbd> + <kbd muiKbd>K</kbd> to search.</p>`,
})
export class KbdBasicDemo {}
