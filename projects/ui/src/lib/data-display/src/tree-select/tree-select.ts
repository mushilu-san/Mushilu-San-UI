import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { useCva } from '@mushilu-san/ui';
import { Tree } from '../tree/tree';
import type { TreeNode } from '../tree/tree.types';

let nextId = 0;

/** Depth-first flatten without per-level array spreading (linear in node count). */
function flatten(nodes: readonly TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  const stack: TreeNode[] = [...nodes].reverse();
  for (let n = stack.pop(); n; n = stack.pop()) {
    out.push(n);
    const kids = n.children;
    if (kids) for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i] as TreeNode);
  }
  return out;
}

/** TreeSelect — a dropdown field whose choices are a tree. */
@Component({
  selector: 'mui-tree-select',
  standalone: true,
  imports: [Tree],
  template: `
    <button
      #trigger
      type="button"
      class="trigger"
      part="trigger"
      aria-haspopup="tree"
      [attr.aria-label]="label() + ': ' + text()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="panelId"
      [attr.aria-disabled]="isDisabled() || null"
      (click)="toggle()"
    >
      <span>{{ text() }}</span>
      <span aria-hidden="true">▾</span>
    </button>
    <div class="panel" part="panel" [id]="panelId" [hidden]="!open()">
      @if (rendered()) {
        <mui-tree
          [nodes]="nodes()"
          [label]="label()"
          [checkboxes]="checkboxes()"
          [selected]="value()"
          [(expanded)]="expanded"
          (selectedChange)="onSelected($event)"
        />
      }
    </div>
  `,
  styleUrl: './tree-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TreeSelect), multi: true },
  ],
  host: {
    '[attr.part]': '"root"',
    '(focusout)': 'onFocusOut($event)',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class TreeSelect implements ControlValueAccessor {
  /** Root nodes. */
  nodes = input.required<readonly TreeNode[]>();
  /** Accessible name of the field. */
  label = input.required<string>();
  /** Text shown while nothing is selected. */
  placeholder = input('Select…');
  /** Allows several leaves to be checked. */
  checkboxes = input(false, { transform: booleanAttribute });
  /** Disables the field. */
  disabled = input(false, { transform: booleanAttribute });
  /** Selected node ids. Two-way bindable with `[(value)]`. */
  value = model<string[]>([]);
  /** Expanded node ids. */
  expanded = model<string[]>([]);

  protected readonly panelId = `mui-tree-select-${++nextId}`;
  protected readonly open = signal(false);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  /** The tree is built on first open (not while closed), then kept so expansion/focus state survives. */
  protected readonly rendered = signal(false);
  private readonly tree = viewChild(Tree);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly _cva = useCva<string[]>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;

  protected readonly text = computed(() => {
    const picked = new Set(this.value());
    const labels = flatten(this.nodes())
      .filter((n) => picked.has(n.id))
      .map((n) => n.label);
    return labels.join(', ') || this.placeholder();
  });

  protected toggle(): void {
    if (this.isDisabled()) return;
    this.open.update((o) => !o);
    if (this.open()) {
      this.rendered.set(true);
      afterNextRender(() => this.tree()?.focus(), { injector: this.injector });
    }
  }

  protected onSelected(ids: string[]): void {
    this.value.set(ids);
    this._cva.onChange(ids);
    if (!this.checkboxes()) this.close();
  }

  protected onEscape(event: Event): void {
    if (!this.open()) return;
    event.stopPropagation();
    this.close();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (this.el.nativeElement.contains(event.relatedTarget as Node | null)) return;
    this.open.set(false);
    this._cva.onTouched();
  }

  private close(): void {
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }

  writeValue(v: string[] | null): void {
    this.value.set(v ?? []);
  }
  registerOnChange(fn: (v: string[]) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
