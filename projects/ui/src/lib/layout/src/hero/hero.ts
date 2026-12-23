import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  numberAttribute,
} from '@angular/core';

/**
 * Hero — page opener: name, headline, tagline, `[slot=facts]`, `[slot=actions]` and a
 * `[slot=media]` photo (square, beside the text; small and above it on narrow screens).
 */
@Component({
  selector: 'mui-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  host: { '[attr.part]': '"root"' },
})
export class Hero {
  /** Main title, usually a name. */
  heading = input.required<string>();
  /** Heading level. Keep `1` unless the page already has an `h1`. */
  level = input(1, { transform: numberAttribute });
  /** Line under the title. */
  headline = input('');
  /** Shorter, muted line under the headline. */
  tagline = input('');
}
