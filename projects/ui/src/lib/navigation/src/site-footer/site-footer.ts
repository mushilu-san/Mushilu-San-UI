import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * SiteFooter — page footer with slots: `[slot=about]`, `[slot=links]` (one `<nav>` per section),
 * `[slot=legal]` and `[slot=copyright]`. Columns stack on narrow screens.
 */
@Component({
  selector: 'mui-site-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.css',
  host: { '[attr.part]': '"root"' },
})
export class SiteFooter {}
