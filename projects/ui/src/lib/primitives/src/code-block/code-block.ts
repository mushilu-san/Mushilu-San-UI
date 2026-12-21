import {
  ApplicationRef,
  ComponentRef,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  EnvironmentInjector,
  afterNextRender,
  createComponent,
  effect,
  inject,
  input,
} from '@angular/core';
import { CopyButton } from '../copy-button/copy-button';

/**
 * CodeBlock — adds a copy button to every `<pre>` inside the host, including HTML inserted with
 * `[innerHTML]`. Each `<pre>` is wrapped in a left-to-right frame; its classes and inline styles
 * (e.g. a syntax highlighter's CSS variables) are left as they are. Angular's own `[innerHTML]`
 * sanitizer removes `style` attributes, so pass trusted build-time HTML if you need them.
 * Needs `styles/prose.css` for the frame layout.
 *
 * Usage:
 *   <article muiCodeBlock class="mui-prose" [innerHTML]="html()"></article>
 */
@Directive({
  selector: '[muiCodeBlock]',
  standalone: true,
})
export class CodeBlock {
  /** Copy button label (translate it). */
  copyLabel = input<string>('Copy');
  /** Label and announcement after copying (translate it). */
  copiedLabel = input<string>('Copied');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly buttons = new Map<HTMLElement, ComponentRef<CopyButton>>();
  private observer: MutationObserver | undefined;

  constructor() {
    afterNextRender(() => {
      this.scan();
      const Observer = this.doc.defaultView?.MutationObserver;
      if (!Observer) return;
      this.observer = new Observer(() => this.scan());
      this.observer.observe(this.host, { childList: true, subtree: true });
    });
    effect(() => {
      const label = this.copyLabel();
      const copied = this.copiedLabel();
      for (const ref of this.buttons.values()) this.setLabels(ref, label, copied);
    });
    inject(DestroyRef).onDestroy(() => {
      this.observer?.disconnect();
      for (const pre of [...this.buttons.keys()]) this.remove(pre);
    });
  }

  private scan(): void {
    for (const pre of [...this.buttons.keys()]) {
      if (!this.host.contains(pre)) this.remove(pre);
    }
    for (const pre of Array.from(this.host.querySelectorAll('pre'))) {
      if (!this.buttons.has(pre)) this.decorate(pre);
    }
  }

  private decorate(pre: HTMLElement): void {
    const frame = this.doc.createElement('div');
    frame.className = 'mui-code-block';
    frame.dir = 'ltr';
    pre.before(frame);

    const ref = createComponent(CopyButton, { environmentInjector: this.injector });
    this.appRef.attachView(ref.hostView);
    ref.setInput('source', pre);
    this.setLabels(ref, this.copyLabel(), this.copiedLabel());
    frame.append(ref.location.nativeElement, pre);
    this.buttons.set(pre, ref);
  }

  private setLabels(ref: ComponentRef<CopyButton>, label: string, copied: string): void {
    ref.setInput('label', label);
    ref.setInput('copiedLabel', copied);
  }

  private remove(pre: HTMLElement): void {
    const ref = this.buttons.get(pre);
    if (!ref) return;
    this.buttons.delete(pre);
    const frame = pre.parentElement;
    if (frame?.classList.contains('mui-code-block')) frame.replaceWith(pre);
    this.appRef.detachView(ref.hostView);
    ref.destroy();
  }
}
