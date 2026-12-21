import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SiteFooter } from '@mushilu-san/ui/navigation';

@Component({
  selector: 'docs-site-footer-basic-demo',
  imports: [SiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<mui-site-footer>
    <p slot="about">A blog about building things.</p>
    <nav slot="links" aria-label="Sections"><a href="/articles">Articles</a></nav>
    <span slot="copyright">2026</span>
  </mui-site-footer>`,
})
export class SiteFooterBasicDemo {}
