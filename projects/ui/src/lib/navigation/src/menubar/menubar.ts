import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Signal,
  ViewEncapsulation,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { handleRovingFocus, resolveDirection } from '@mushilu-san/ui';
import { MENUBAR_CONTEXT, MenubarContext } from './menubar-context';

@Component({
  selector: 'mui-menubar',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './menubar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [{ provide: MENUBAR_CONTEXT, useExisting: forwardRef(() => Menubar) }],
  host: {
    role: 'menubar',
    '[attr.aria-label]': 'label()',
    '[attr.part]': '"root"',
    '(keydown)': 'onKeydown($event)',
  },
})
export class Menubar implements MenubarContext {
  /** Accessible name of the menubar. Default `Menu bar`. */
  label = input('Menu bar');

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly doc = inject(DOCUMENT);
  private readonly _openId = signal<string | null>(null);
  readonly openId: Signal<string | null> = this._openId.asReadonly();

  setOpen(id: string | null): void {
    this._openId.set(id);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const triggers = Array.from(
      (this.el.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[muiMenubarTrigger]'),
    );
    if (!triggers.length) return;

    const openId = this._openId();
    const openTrigger = openId
      ? triggers.find(
          (t) => t.closest<HTMLElement>('[data-menubar-menu]')?.dataset['menubarMenuId'] === openId,
        )
      : undefined;

    if (event.key === 'Escape') {
      const active = this.doc.activeElement;
      const activeIdx = active instanceof HTMLElement ? triggers.indexOf(active) : -1;
      this._openId.set(null);
      // Prefer the trigger owning the menu that was just closed — focus may be on a
      // menu item inside the content (reached via roving focus), not the trigger
      // itself, and that content unmounts once isOpen() flips false. Falling back to
      // "was a trigger already focused" covers the case where no menu was open.
      (openTrigger ?? (activeIdx >= 0 ? triggers[activeIdx] : undefined))?.focus();
      return;
    }

    const wasOpen = this._openId() !== null;
    // With focus on an item inside an open menu, the "current" trigger is the one owning that
    // menu; otherwise ArrowLeft/Right would restart from the first/last trigger.
    const active = this.doc.activeElement;
    const current =
      active instanceof HTMLElement && triggers.includes(active) ? active : (openTrigger ?? active);
    const moved = handleRovingFocus(event, triggers, current, {
      orientation: 'horizontal',
      rtl: resolveDirection(this.el.nativeElement) === 'rtl',
    });
    if (moved && wasOpen) {
      const nextTrigger = this.doc.activeElement;
      const menuEl =
        nextTrigger instanceof HTMLElement
          ? nextTrigger.closest<HTMLElement>('[data-menubar-menu]')
          : null;
      this._openId.set(menuEl?.dataset['menubarMenuId'] ?? null);
    }
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.el.nativeElement.contains(event.target as Node)) {
      this._openId.set(null);
    }
  }
}
