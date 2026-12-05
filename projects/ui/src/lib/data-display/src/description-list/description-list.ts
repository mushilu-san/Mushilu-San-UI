import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

export interface DescriptionItem {
  term: string;
  description: string | number;
}

/** DescriptionList — term and value pairs as a native `<dl>`. */
@Component({
  selector: 'mui-description-list',
  standalone: true,
  template: `
    <dl>
      @for (item of items(); track item.term) {
        <div class="row" part="row">
          <dt part="term">{{ item.term }}</dt>
          <dd part="description">{{ item.description }}</dd>
        </div>
      }
    </dl>
  `,
  styleUrl: './description-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class DescriptionList {
  /** Pairs to show, with unique terms. */
  items = input.required<readonly DescriptionItem[]>();
}
