import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/**
 * Meta — a metadata line (date · updated · reading time). Each child element is one item; the
 * separators are decorative.
 *
 * Usage:
 *   <mui-meta><time datetime="2026-05-04">4 May</time><span>5 min read</span></mui-meta>
 */
@Component({
  selector: 'mui-meta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  template: '<ng-content />',
  styleUrl: './meta.css',
  host: { '[attr.part]': '"root"' },
})
export class Meta {}
