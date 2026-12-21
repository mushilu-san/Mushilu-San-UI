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
 * a `[slot=meta]` row. Set `lang` / `dir` on the element for mixed-language lists.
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
  host: { '[attr.part]': '"root"' },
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

  /** The link was clicked. Call `preventDefault()` on the event to route in-app instead. */
  readonly clicked = output<MouseEvent>();
}
