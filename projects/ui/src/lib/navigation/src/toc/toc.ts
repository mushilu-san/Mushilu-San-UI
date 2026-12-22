import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface TocItem {
  /** `id` of the target heading. */
  id: string;
  text: string;
  /** Heading level (2, 3, …). Deeper items are indented. */
  depth: number;
}

/** Toc — table of contents: a navigation landmark with anchors to the page's headings. */
@Component({
  selector: 'mui-toc',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  imports: [NgTemplateOutlet],
  templateUrl: './toc.html',
  styleUrl: './toc.css',
  host: { '[attr.part]': '"root"' },
})
export class Toc {
  items = input.required<TocItem[]>();
  /** Title and accessible name (translate it). */
  label = input<string>('On this page');
  /** Put the list in a disclosure that starts closed on screens narrower than 48rem. */
  collapsible = input(false, { transform: booleanAttribute });

  private readonly doc = inject(DOCUMENT);
  /** Keeps `#id` links on the current page even with `<base href="/">`. */
  protected readonly path = this.doc.location?.pathname ?? '';
  protected readonly open = signal(true);
  private readonly minDepth = computed(() => Math.min(...this.items().map((i) => i.depth)));

  constructor() {
    afterNextRender(() => {
      const query = this.doc.defaultView?.matchMedia?.('(min-width: 48rem)');
      if (query && !query.matches) this.open.set(false);
    });
  }

  protected indent(item: TocItem): number {
    return item.depth - this.minDepth();
  }
}
