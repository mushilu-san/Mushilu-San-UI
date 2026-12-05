import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  Signal,
  ViewEncapsulation,
  effect,
  input,
  model,
  signal,
} from '@angular/core';
import type { TabsOrientation } from './tabs.types';

export const TABS_CONTEXT = new InjectionToken<Tabs>('TABS_CONTEXT');

// Module counter: gives each <mui-tabs> a unique id prefix so tab/panel ids
// stay unique when several Tabs on one page share values (A-7, #686).
let nextTabsUid = 0;

@Component({
  selector: 'mui-tabs',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './tabs.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.data-orientation]': 'orientation()',
    '[attr.part]': '"tabs"',
  },
  providers: [{ provide: TABS_CONTEXT, useExisting: Tabs }],
})
export class Tabs {
  /** Value of the selected tab. Two-way bindable with `[(activeTab)]`. */
  activeTab = model<string>('');
  /** Whether the tab list runs horizontally or vertically. Default `horizontal`. */
  orientation = input<TabsOrientation>('horizontal');
  readonly uid = `t${++nextTabsUid}`;

  private readonly _tabs = signal<readonly { value: string; disabled: Signal<boolean> }[]>([]);

  constructor() {
    // No tab selected yet: fall back to the first enabled one so the tablist is tabbable
    // and a panel is visible.
    effect(() => {
      if (this.activeTab()) return;
      const first = this._tabs().find((t) => !t.disabled());
      if (first) this.activeTab.set(first.value);
    });
  }

  /** Called by each Tab on init. Returns an unregister fn. */
  registerTab(value: string, disabled: Signal<boolean>): () => void {
    const entry = { value, disabled };
    this._tabs.update((l) => [...l, entry]);
    return () => this._tabs.update((l) => l.filter((t) => t !== entry));
  }
}
