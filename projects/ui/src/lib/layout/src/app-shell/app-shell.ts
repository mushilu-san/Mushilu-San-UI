import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  model,
  output,
} from '@angular/core';
import type { ShellDirection, ShellNavItem, ShellNavigate } from './app-shell.types';

let shellUid = 0;

/**
 * Application frame: skip link, header (brand slot, title, actions slot), a side navigation on wide
 * screens and a bottom navigation on narrow ones, and the main content. Hebrew and right-to-left by
 * default (`dir="rtl"`, `lang="he-IL"`); set `dir`/`lang` for other locales.
 *
 * Slots: `[muiShellBrand]`, `[muiShellActions]`, and the default slot for the page.
 */
@Component({
  selector: 'mui-app-shell',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: {
    '[attr.part]': '"root"',
    '[attr.dir]': 'dir()',
    '[attr.lang]': 'lang()',
  },
})
export class AppShell {
  /** Navigation entries, shown in the side navigation and the bottom navigation. */
  navItems = input<readonly ShellNavItem[]>([]);
  /** Key of the current page. Two-way bindable with `[(current)]`. */
  current = model('');
  /** Text direction. Default `rtl`. */
  dir = input<ShellDirection>('rtl');
  /** Language of the shell. Default `he-IL`. */
  lang = input('he-IL');
  /** Page or app title in the header. */
  heading = input('');
  /** Accessible name of the navigation landmarks. */
  navLabel = input('ניווט ראשי');
  /** Text of the skip link. */
  skipLabel = input('דלג לתוכן הראשי');

  /** Emitted when the user picks a navigation entry (link or button). */
  readonly navigate = output<ShellNavigate>();

  protected readonly mainId = `mui-shell-main-${shellUid++}`;

  protected pick(item: ShellNavItem, event: Event): void {
    this.current.set(item.key);
    this.navigate.emit({ item, event });
  }
}
