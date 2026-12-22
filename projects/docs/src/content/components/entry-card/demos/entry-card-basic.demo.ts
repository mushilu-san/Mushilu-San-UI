import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EntryCard } from '@mushilu-san/ui/data-display';

@Component({
  selector: 'docs-entry-card-basic-demo',
  imports: [EntryCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-entry-card
    heading="Signals in practice"
    href="/posts/signals"
    summary="A year with signals."
  >
    <span slot="meta">4 May</span>
  </mui-entry-card>`,
})
export class EntryCardBasicDemo {}
