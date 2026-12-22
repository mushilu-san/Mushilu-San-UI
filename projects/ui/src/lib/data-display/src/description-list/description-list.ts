import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export interface DescriptionItem {
  term: string;
  description: string | number;
  /** Rich value (a list, chips…): rendered in place of `description`. The template gets the item as `$implicit`. */
  content?: TemplateRef<{ $implicit: DescriptionItem }>;
}

/** DescriptionList — term and value pairs as a native `<dl>`. */
@Component({
  selector: 'mui-description-list',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    <dl>
      @for (item of items(); track item.term) {
        <div class="row" part="row">
          <dt part="term">{{ item.term }}</dt>
          <dd part="description">
            @if (item.content; as tpl) {
              <ng-container
                [ngTemplateOutlet]="tpl"
                [ngTemplateOutletContext]="{ $implicit: item }"
              />
            } @else {
              {{ item.description }}
            }
          </dd>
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
