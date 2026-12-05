import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * PageHeader — page title, description and actions. Project `[muiPageBreadcrumb]` above the
 * title and `[muiPageActions]` beside it. Renders the page's `h1`.
 */
@Component({
  selector: 'mui-page-header',
  standalone: true,
  template: `
    <ng-content select="[muiPageBreadcrumb]" />
    <div class="row">
      <div class="text">
        <h1 part="title">{{ heading() }}</h1>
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
  /** Short text under the title. */
  description = input('');
}
