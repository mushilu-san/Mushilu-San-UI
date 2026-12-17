import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SIDEBAR_CONTEXT, SidebarContext } from './sidebar-context';

/** Keep in sync with the media query in sidebar.css. */
const MOBILE_QUERY = '(max-width: 47.98rem)';

@Component({
  selector: 'mui-sidebar',
  standalone: true,
  template: `
    @if (mobileOpen()) {
      <div class="backdrop" part="backdrop" aria-hidden="true" (click)="closeMobile()"></div>
    }
    <div class="panel" part="panel"><ng-content /></div>
  `,
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: SIDEBAR_CONTEXT,
      // On narrow screens the children follow the overlay state, not `expanded`.
      useFactory: (): SidebarContext => {
        const sidebar = inject(forwardRef(() => Sidebar));
        return { expanded: sidebar.shown, toggle: () => sidebar.toggle() };
      },
    },
  ],
  host: {
    role: 'navigation',
    '[attr.aria-label]': 'label()',
    '[attr.data-expanded]': 'shown() ? "" : null',
    '[attr.data-collapsed]': '!shown() ? "" : null',
    '[attr.data-responsive]': 'collapsible() ? "" : null',
    '[attr.data-mobile-open]': 'mobileOpen() ? "" : null',
    '(click)': 'onClick($event)',
    '(focusout)': 'onFocusOut($event)',
    '(document:keydown.escape)': 'onEscape()',
    '[attr.part]': '"root"',
  },
})
export class Sidebar {
  /** Whether the sidebar shows its labels. Two-way bindable with `[(expanded)]`. */
  expanded = model(true);
  /** Accessible name of the navigation landmark. Default `Sidebar navigation`. */
  label = input('Sidebar navigation');
  /** Allows the trigger to collapse the sidebar. Default `true`. */
  collapsible = input(true, { transform: booleanAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView?.matchMedia?.(MOBILE_QUERY);
  private readonly narrow = signal(this.media?.matches ?? false);
  private readonly drawerOpen = signal(false);
  private readonly isMobile = computed(() => this.narrow() && this.collapsible());

  /** @internal Whether the mobile overlay is open. */
  readonly mobileOpen = computed(() => this.isMobile() && this.drawerOpen());
  /** @internal Whether labels are visible right now. */
  readonly shown = computed(() => (this.isMobile() ? this.drawerOpen() : this.expanded()));

  constructor() {
    const onChange = (event: MediaQueryListEvent) => {
      this.narrow.set(event.matches);
      this.drawerOpen.set(false);
    };
    this.media?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener('change', onChange));
  }

  /** Collapses or expands the sidebar. On narrow screens it opens or closes the overlay. */
  toggle(): void {
    if (!this.collapsible()) return;
    if (this.isMobile()) {
      this.drawerOpen.update((v) => !v);
    } else {
      this.expanded.update((v) => !v);
    }
  }

  protected closeMobile(): void {
    this.drawerOpen.set(false);
  }

  protected onEscape(): void {
    if (!this.mobileOpen()) return;
    const active = this.doc.activeElement;
    this.closeMobile();
    if (active === this.doc.body || this.host.contains(active)) {
      this.host.querySelector<HTMLElement>('[part="trigger"]')?.focus();
    }
  }

  protected onClick(event: Event): void {
    if ((event.target as Element).closest('a[part="item"]')) this.closeMobile();
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.contains(next)) this.closeMobile();
  }
}
