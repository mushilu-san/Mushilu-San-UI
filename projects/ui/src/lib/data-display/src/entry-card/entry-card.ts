import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/**
 * EntryCard — a listing card: a real heading (optionally a link covering the card), a summary and
 * a `[slot=meta]` row. Optional `[slot=media]` renders first and `[slot=eyebrow]` above the title. Set `lang` / `dir` on the element for mixed-language lists.
 *
 * Usage:
 *   <mui-entry-card heading="Title" href="/post" [headingLevel]="3" summary="Short text">
 *     <span slot="meta">4 May</span>
 *   </mui-entry-card>
 */
@Component({
  selector: 'mui-entry-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  imports: [NgTemplateOutlet],
  templateUrl: './entry-card.html',
  styleUrl: './entry-card.css',
  host: { '[attr.part]': '"root"', '[attr.data-variant]': 'variant()' },
})
export class EntryCard {
  /** Title text. */
  heading = input.required<string>();
  /** Heading element to render: 2, 3 or 4. Default 2. */
  headingLevel = input(2, { transform: numberAttribute });
  /** Makes the title a link whose click area covers the whole card. */
  href = input<string | undefined>(undefined);
  /** Short text under the title. */
  summary = input<string | undefined>(undefined);
  /** `hreflang` of the title link, for entries shown in another language. */
  hreflang = input<string | undefined>(undefined);
  /** `lang` applied to the heading and summary only, so the meta row keeps the page language. */
  headingLang = input<string | undefined>(undefined);
  /** `dir` applied to the heading and summary only. */
  headingDir = input<'ltr' | 'rtl' | 'auto' | undefined>(undefined);
  /** `card` (default) is boxed; `row` is a borderless compact row with a one-line summary. */
  variant = input<'card' | 'row'>('card');

  /** The link was clicked. Call `preventDefault()` on the event to route in-app instead. */
  /** `view-transition-name` set on the title, to morph it into the destination page's title. */
  titleTransitionName = input<string | undefined>(undefined);

  readonly clicked = output<MouseEvent>();
}
