import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DESIGN_TOKENS } from '../../../generated/design-tokens';

type Preview = 'color' | 'space' | 'radius' | 'shadow' | 'none';

interface Section {
  id: string;
  title: string;
  preview: Preview;
  prefixes: string[];
}

const SECTIONS: Section[] = [
  { id: 'colours', title: 'Colours', preview: 'color', prefixes: ['color'] },
  { id: 'spacing', title: 'Spacing', preview: 'space', prefixes: ['space'] },
  { id: 'radius', title: 'Border radius', preview: 'radius', prefixes: ['radius'] },
  { id: 'shadows', title: 'Shadows', preview: 'shadow', prefixes: ['shadow'] },
  {
    id: 'typography',
    title: 'Typography',
    preview: 'none',
    prefixes: ['font', 'line-height', 'letter-spacing'],
  },
  { id: 'layers', title: 'Z-index layers', preview: 'none', prefixes: ['z'] },
  { id: 'motion', title: 'Transitions', preview: 'none', prefixes: ['duration', 'easing'] },
];

@Component({
  selector: 'docs-tokens-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      max-width: var(--docs-content-max);
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mui-space-3);
      padding-block: var(--mui-space-2);
      border-bottom: 1px solid var(--mui-color-border);
    }
    code {
      overflow-wrap: anywhere;
    }
    .value {
      margin-inline-start: auto;
      min-width: 0;
      color: var(--mui-color-text-muted);
      font-size: var(--mui-font-size-sm);
      overflow-wrap: anywhere;
    }
    .swatch {
      flex: none;
      width: 40px;
      height: 40px;
    }
    .color,
    .radius,
    .shadow {
      border: 1px solid var(--mui-color-border);
    }
    .color {
      border-radius: var(--mui-radius-md);
    }
    .radius {
      background: var(--mui-color-primary-subtle);
    }
    .shadow {
      background: var(--mui-color-surface-raised);
    }
    .space {
      height: 16px;
      background: var(--mui-color-primary);
    }
  `,
  template: `
    <h1>Design tokens</h1>
    <p>
      Components consume <code>--mui-*</code> semantic tokens, never raw palette values. Override a
      token to restyle every component that uses it.
    </p>
    @for (section of sections; track section.id) {
      <section [attr.aria-labelledby]="section.id">
        <h2 [id]="section.id">{{ section.title }}</h2>
        <ul>
          @for (token of section.tokens; track token.name) {
            <li>
              @switch (section.preview) {
                @case ('color') {
                  <span
                    class="swatch color"
                    aria-hidden="true"
                    [style.background]="'var(' + token.name + ')'"
                  ></span>
                }
                @case ('radius') {
                  <span
                    class="swatch radius"
                    aria-hidden="true"
                    [style.border-radius]="'var(' + token.name + ')'"
                  ></span>
                }
                @case ('shadow') {
                  <span
                    class="swatch shadow"
                    aria-hidden="true"
                    [style.box-shadow]="'var(' + token.name + ')'"
                  ></span>
                }
                @case ('space') {
                  <span
                    class="space"
                    aria-hidden="true"
                    [style.width]="'var(' + token.name + ')'"
                  ></span>
                }
              }
              <code>{{ token.name }}</code>
              <span class="value">{{ token.value }}</span>
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class TokensPage {
  protected readonly sections = SECTIONS.map((section) => ({
    ...section,
    tokens: DESIGN_TOKENS.filter((token) =>
      section.prefixes.some((prefix) => token.name.startsWith(`--mui-${prefix}-`)),
    ),
  }));
}
