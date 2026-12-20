import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  Signal,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { injectLabels } from '@mushilu-san/ui';

export interface CommandContext {
  readonly search: Signal<string>;
  setSearch(value: string): void;
  onItemActivated(value: string, label: string): void;
  focusNext(): void;
  focusPrev(): void;
  /** True while at least one item matches the search. Optional for custom contexts. */
  readonly hasMatches?: Signal<boolean>;
  /** Called by each item with a signal telling whether it is currently visible. Returns an unregister fn. */
  registerItem?(visible: Signal<boolean>): () => void;
}

export const COMMAND_CONTEXT = new InjectionToken<CommandContext>('COMMAND_CONTEXT');

/**
 * Command — a searchable command palette.
 *
 * Usage:
 *   <mui-command>
 *     <mui-command-input placeholder="Search…" />
 *     <mui-command-empty>No results found.</mui-command-empty>
 *     <mui-command-group label="Actions">
 *       <mui-command-item value="new-file">New file</mui-command-item>
 *       <mui-command-item value="new-folder">New folder</mui-command-item>
 *     </mui-command-group>
 *   </mui-command>
 */
@Component({
  selector: 'mui-command',
  standalone: true,
  templateUrl: './command.html',
  styleUrl: './command.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: COMMAND_CONTEXT,
      /* v8 ignore next 8 -- DI factory body; all lambdas are exercised via tests but V8 misattributes coverage here */
      useFactory: (self: Command, host: ElementRef<HTMLElement>) => ({
        search: self.search,
        setSearch: (v: string) => self.search.set(v),
        onItemActivated: (value: string, label: string) =>
          self.itemActivated.emit({ value, label }),
        focusNext: () => self.moveFocus(1, host.nativeElement),
        focusPrev: () => self.moveFocus(-1, host.nativeElement),
        hasMatches: self.hasMatches,
        registerItem: (visible: Signal<boolean>) => self.registerItem(visible),
      }),
      deps: [Command, ElementRef],
    },
  ],
  host: { '[attr.part]': '"root"' },
})
export class Command {
  protected readonly l = injectLabels();
  private readonly doc = inject(DOCUMENT);

  /** The current search string — two-way bindable. */
  search = model('');
  /** Placeholder for the built-in CommandInput (if used without a custom input). */
  placeholder = input('Search…');

  /** Emits the `value` and `label` of the item the user runs. */
  readonly itemActivated = output<{ value: string; label: string }>();

  // A mutable set plus a version counter: copying an array per item made mounting N items O(N²).
  private readonly items = new Set<Signal<boolean>>();
  private readonly itemsVersion = signal(0);

  /** True when at least one registered item is visible for the current search. */
  readonly hasMatches = computed(() => {
    this.itemsVersion();
    for (const visible of this.items) if (visible()) return true;
    return false;
  });

  registerItem(visible: Signal<boolean>): () => void {
    this.items.add(visible);
    this.itemsVersion.update((v) => v + 1);
    return () => {
      this.items.delete(visible);
      this.itemsVersion.update((v) => v + 1);
    };
  }

  moveFocus(direction: 1 | -1, host: HTMLElement): void {
    // Skip disabled items and items filtered out by the search (their host is display:none,
    // which makes .focus() a silent no-op and would strand keyboard focus).
    const items = Array.from(
      host.querySelectorAll<HTMLElement>('[data-command-item]:not([aria-disabled="true"])'),
    ).filter((el) => el.closest<HTMLElement>('mui-command-item')?.style.display !== 'none');
    if (!items.length) return;
    const active = this.doc.activeElement as HTMLElement | null;
    const idx = active ? items.indexOf(active) : -1;
    // H-C-f453c0: from outside the list (e.g. the input) ArrowUp must land on the last
    // item, not len-2 — step from "before the first" / "after the last" instead.
    const next =
      idx < 0
        ? direction === 1
          ? 0
          : items.length - 1
        : (idx + direction + items.length) % items.length;
    items[next]?.focus();
  }
}
