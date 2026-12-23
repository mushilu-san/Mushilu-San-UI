import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  numberAttribute,
} from '@angular/core';

/**
 * PageHeader — page title, description and actions. Project `[muiPageBreadcrumb]` above the
 * title and `[muiPageActions]` beside it.
 */
@Component({
  selector: 'mui-page-header',
  standalone: true,
  template: `
    <ng-content select="[muiPageBreadcrumb]" />
    <div class="row">
      <div class="text">
        @switch (level()) {
          @case (2) {
            <h2 class="title" part="title">{{ heading() }}</h2>
          }
          @case (3) {
            <h3 class="title" part="title">{{ heading() }}</h3>
          }
          @case (4) {
            <h4 class="title" part="title">{{ heading() }}</h4>
          }
          @case (5) {
            <h5 class="title" part="title">{{ heading() }}</h5>
          }
          @case (6) {
            <h6 class="title" part="title">{{ heading() }}</h6>
          }
          @default {
            <h1 class="title" part="title">{{ heading() }}</h1>
          }
        }
        @if (description()) {
          <p part="description">{{ description() }}</p>
        }
      </div>
      <div class="actions" part="actions"><ng-content select="[muiPageActions]" /></div>
    </div>
    <ng-content />
  `,
  styleUrl: './page-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class PageHeader {
  /** Page title. */
  heading = input.required<string>();
  /** Heading level. Keep `1` unless the page already has an `h1`. */
  level = input(1, { transform: numberAttribute });
  /** Short text under the title. */
  description = input('');
}
