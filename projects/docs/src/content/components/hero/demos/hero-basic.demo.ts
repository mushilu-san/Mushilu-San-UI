import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Hero } from '@mushilu-san/ui/layout';

@Component({
  selector: 'docs-hero-basic-demo',
  imports: [Hero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-hero
    level="2"
    heading="Ada Lovelace"
    headline="Engineer"
    tagline="I build things."
  />`,
})
export class HeroBasicDemo {}
