import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  numberAttribute,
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
  /** Put the list in a disclosure that starts closed on screens narrower than `breakpoint` (48rem). */
  collapsible = input(false, { transform: booleanAttribute });

  /** Viewport width (any CSS length) from which a `collapsible` list starts open. Default `48rem`. */
  breakpoint = input<string>('48rem');
  /** Renders the title as a heading of this level (2–6) so it appears in the document outline. */
  headingLevel = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => {
      const n = numberAttribute(v, 0);
      return n >= 2 && n <= 6 ? n : undefined;
    },
  });

  private readonly doc = inject(DOCUMENT);
  protected readonly open = signal(true);
  private readonly minDepth = computed(() => Math.min(...this.items().map((i) => i.depth)));

  constructor() {
    afterNextRender(() => {
      const query = this.doc.defaultView?.matchMedia?.(`(min-width: ${this.breakpoint()})`);
      if (query && !query.matches) this.open.set(false);
    });
  }

  /** Keeps `#id` links on the current page even with `<base href="/">`; the path is read on each render so in-app navigation can't leave it stale. */
  protected href(item: TocItem): string {
    return `${this.doc.location?.pathname ?? ''}#${item.id}`;
  }

  protected indent(item: TocItem): number {
    return item.depth - this.minDepth();
  }
}
