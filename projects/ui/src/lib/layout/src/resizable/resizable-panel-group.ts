import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  Signal,
  ViewEncapsulation,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { createDrag, resolveDirection, type DragSession } from '@mushilu-san/ui';
import {
  RESIZABLE_GROUP_CONTEXT,
  ResizableGroupContext,
  ResizablePanelRegistration,
} from './resizable-context';

interface PanelEntry {
  defaultSize: number;
  minSize: number;
  maxSize: number;
}

@Component({
  selector: 'mui-resizable-panel-group',
  standalone: true,
  template: '<ng-content />',
  styleUrl: './resizable-panel-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    {
      provide: RESIZABLE_GROUP_CONTEXT,
      useExisting: forwardRef(() => ResizablePanelGroup),
    },
  ],
  host: {
    '[attr.data-direction]': 'direction()',
    '[attr.part]': '"root"',
  },
})
export class ResizablePanelGroup implements ResizableGroupContext, OnDestroy {
  /** Layout axis: `horizontal` places panels side by side, `vertical` stacks them. Default `horizontal`. */
  direction = input<'horizontal' | 'vertical'>('horizontal');

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly doc = inject(DOCUMENT);

  private readonly _registry: PanelEntry[] = [];
  private readonly _sizes: ReturnType<typeof signal<number[]>> = signal([]);
  private readonly _entryBySignal = new Map<Signal<number>, PanelEntry>();

  private _dragState: {
    panelAIdx: number;
    panelBIdx: number;
    containerSize: number;
    startPos: number;
    /** -1 for horizontal drags under RTL (panel A sits on the right). */
    sign: 1 | -1;
  } | null = null;

  private _dragSession: DragSession | null = null;

  registerPanel(defaultSize: number, minSize: number, maxSize: number): ResizablePanelRegistration {
    const entry: PanelEntry = { defaultSize, minSize, maxSize };
    this._registry.push(entry);
    this._recalculateSizes();

    // Looks up its slot by entry identity (not a captured index) so it keeps
    // pointing at the right size after other panels are unregistered.
    const sizeSignal = computed(() => {
      const i = this._registry.indexOf(entry);
      return i === -1 ? defaultSize : (this._sizes()[i] ?? defaultSize);
    });
    this._entryBySignal.set(sizeSignal, entry);

    return { idx: this._registry.indexOf(entry), size: sizeSignal };
  }

  unregisterPanel(registration: ResizablePanelRegistration): void {
    const entry = this._entryBySignal.get(registration.size);
    if (!entry) return;
    const i = this._registry.indexOf(entry);
    if (i === -1) return;
    this._registry.splice(i, 1);
    this._entryBySignal.delete(registration.size);
    this._recalculateSizes();
  }

  private _recalculateSizes(): void {
    const total = this._registry.reduce((s, p) => s + p.defaultSize, 0) || 100;
    this._sizes.set(this._registry.map((p) => (p.defaultSize / total) * 100));
  }

  startResize(event: PointerEvent, handleEl: HTMLElement): void {
    const parent = handleEl.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children);
    const handlePos = siblings.indexOf(handleEl);
    const panelAIdx = Math.floor((handlePos - 1) / 2);
    const panelBIdx = panelAIdx + 1;

    if (panelAIdx < 0 || panelBIdx >= this._registry.length) return;

    const containerRect = this.el.nativeElement.getBoundingClientRect();
    const containerSize =
      this.direction() === 'horizontal' ? containerRect.width : containerRect.height;

    handleEl.setPointerCapture?.(event.pointerId);

    this._dragState = {
      panelAIdx,
      panelBIdx,
      containerSize,
      startPos: this.direction() === 'horizontal' ? event.clientX : event.clientY,
      sign:
        this.direction() === 'horizontal' &&
        resolveDirection(this.el.nativeElement, this.doc) === 'rtl'
          ? -1
          : 1,
    };

    this._dragSession?.destroy();
    this._dragSession = createDrag(this.doc, {
      onMove: (e) => this._onPointerMove(e),
      onEnd: () => {
        this._dragState = null;
      },
      // H-C-533996: a cancelled gesture (e.g. touch scroll took over) must not leave a stuck drag.
      onCancel: () => {
        this._dragState = null;
      },
    });
  }

  private _onPointerMove(event: PointerEvent): void {
    const state = this._dragState;
    if (!state) return;
    const { panelAIdx, panelBIdx, containerSize, startPos, sign } = state;

    const pos = this.direction() === 'horizontal' ? event.clientX : event.clientY;
    const deltaAbs = (pos - startPos) * sign;
    if (containerSize === 0) return;
    const deltaPct = (deltaAbs / containerSize) * 100;

    this._applyDelta(panelAIdx, panelBIdx, deltaPct);
    state.startPos = pos;
  }

  resizeByPercent(handleEl: HTMLElement, deltaPct: number): void {
    const panelAIdx = this._panelBeforeHandle(handleEl);
    const panelBIdx = panelAIdx + 1;
    if (panelAIdx < 0 || panelBIdx >= this._registry.length) return;
    this._applyDelta(panelAIdx, panelBIdx, deltaPct);
  }

  /** Current size of the panel before the handle, as a percentage (#727: aria-valuenow). */
  handleValue(handleEl: HTMLElement): number {
    const idx = this._panelBeforeHandle(handleEl);
    return idx < 0 ? 0 : Math.round(this._sizes()[idx] ?? 0);
  }

  private _panelBeforeHandle(handleEl: HTMLElement): number {
    const parent = handleEl.parentElement;
    if (!parent) return -1;
    const handlePos = Array.from(parent.children).indexOf(handleEl);
    return Math.floor((handlePos - 1) / 2);
  }

  private _applyDelta(panelAIdx: number, panelBIdx: number, deltaPct: number): void {
    this._sizes.update((sizes) => {
      const s = [...sizes];
      const reg = this._registry;
      const a = reg[panelAIdx];
      const b = reg[panelBIdx];
      // Whatever A gains B loses (and vice versa), so the move is limited by BOTH panels' bounds;
      // otherwise one panel could keep growing after the other hit its limit and the total drifts.
      const maxGrow = Math.max(0, Math.min(a.maxSize - s[panelAIdx], s[panelBIdx] - b.minSize));
      const maxShrink = Math.max(0, Math.min(s[panelAIdx] - a.minSize, b.maxSize - s[panelBIdx]));
      const delta = Math.max(-maxShrink, Math.min(maxGrow, deltaPct));
      s[panelAIdx] = s[panelAIdx] + delta;
      s[panelBIdx] = s[panelBIdx] - delta;
      return s;
    });
  }

  ngOnDestroy(): void {
    this._dragSession?.destroy();
  }
}
