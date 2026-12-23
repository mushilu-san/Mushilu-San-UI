import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * SiteFooter — page footer with slots: `[slot=about]`, `[slot=links]` (one `<nav>` per section),
 * `[slot=legal]` and `[slot=copyright]`. For a contact band above them, use `[slot=contact]` (heading and
 * text) and `[slot=actions]` (buttons). Columns and band wrap on narrow screens. Set
 * `--mui-site-footer-bg` for a muted background.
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
