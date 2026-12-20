import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { resolveDirection } from '@mushilu-san/ui';
import type { TreeNode, TreeSelectionMode } from './tree.types';

interface FlatNode {
  node: TreeNode;
  parent: TreeNode | null;
  level: number;
  position: number;
  size: number;
  hasChildren: boolean;
  expanded: boolean;
}

/** Ids a checkbox on this node controls: its enabled leaves, or itself when it is a leaf. */
function leafIds(node: TreeNode): string[] {
  if (!node.children?.length) return node.disabled ? [] : [node.id];
  return node.children.flatMap(leafIds);
}

type CheckedState = 'true' | 'false' | 'mixed';

/** Tree — expandable hierarchy with single, multiple or checkbox selection. */
@Component({
  selector: 'mui-tree',
  standalone: true,
  templateUrl: './tree.html',
  styleUrl: './tree.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { '[attr.part]': '"root"' },
})
export class Tree {
  /** Root nodes. */
  nodes = input.required<readonly TreeNode[]>();
  /** Accessible name of the tree. */
  label = input.required<string>();
  /** `single` or `multiple` selection. Ignored with `checkboxes`. */
  selectionMode = input<TreeSelectionMode>('single');
  /** Shows checkboxes. Checking a parent checks its leaves; `selected` holds leaf ids. */
  checkboxes = input(false, { transform: booleanAttribute });
  /** Selected node ids. Two-way bindable with `[(selected)]`. */
  selected = model<string[]>([]);
  /** Expanded node ids. Two-way bindable with `[(expanded)]`. */
  expanded = model<string[]>([]);

  /**
   * Height in px of the scrolling area. Above 0 only the visible nodes are rendered (big trees),
   * and every node is `itemHeight` tall. Default 0 renders all nodes.
   */
  virtualHeight = input(0, { transform: numberAttribute });
  /** Node height in px when `virtualHeight` is set. Default 44 (the touch target). */
  itemHeight = input(44, { transform: numberAttribute });

  private readonly scrollTop = signal(0);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly focusedId = signal<string | null>(null);

  protected readonly visible = computed(() => {
    const open = new Set(this.expanded());
    const out: FlatNode[] = [];
    const walk = (nodes: readonly TreeNode[], parent: TreeNode | null, level: number): void => {
      nodes.forEach((node, i) => {
        const hasChildren = !!node.children?.length;
        const expanded = hasChildren && open.has(node.id);
        out.push({
          node,
          parent,
          level,
          position: i + 1,
          size: nodes.length,
          hasChildren,
          expanded,
        });
        if (expanded) walk(node.children ?? [], node, level + 1);
      });
    };
    walk(this.nodes(), null, 1);
    return out;
  });

  protected readonly window = computed(
    () => {
      const total = this.visible().length;
      const viewport = this.virtualHeight();
      if (viewport <= 0) return { start: 0, end: total, before: 0, after: 0 };
      const h = this.itemHeight();
      const first = Math.floor(this.scrollTop() / h);
      const start = Math.max(0, first - 8);
      const end = Math.min(total, first + Math.ceil(viewport / h) + 8);
      return { start, end, before: start * h, after: (total - end) * h };
    },
    { equal: (a, b) => a.start === b.start && a.end === b.end && a.after === b.after },
  );

  protected readonly rendered = computed(() =>
    this.virtualHeight() > 0
      ? this.visible().slice(this.window().start, this.window().end)
      : this.visible(),
  );

  protected onScroll(event: Event): void {
    if (this.virtualHeight() <= 0) return;
    const h = this.itemHeight();
    // Snap to whole nodes so the signal changes only when a new node scrolls in.
    this.scrollTop.set(Math.floor((event.currentTarget as HTMLElement).scrollTop / h) * h);
  }

  /** The one node in the tab order. */
  protected readonly tabId = computed(() => {
    const visible = this.visible();
    const wanted = this.focusedId() ?? this.selected()[0];
    return visible.some((f) => f.node.id === wanted) ? wanted : visible[0]?.node.id;
  });

  protected readonly selectedSet = computed(() => new Set(this.selected()));

  /** Checked state of every node, built in one pass over the tree (O(n), not O(n × depth)). */
  private readonly checkedStates = computed(() => {
    const states = new Map<string, CheckedState>();
    if (!this.checkboxes()) return states;
    const selected = this.selectedSet();
    const walk = (node: TreeNode): { total: number; checked: number } => {
      let total = 0;
      let checked = 0;
      if (!node.children?.length) {
        if (!node.disabled) {
          total = 1;
          checked = selected.has(node.id) ? 1 : 0;
        }
      } else {
        for (const child of node.children) {
          const sub = walk(child);
          total += sub.total;
          checked += sub.checked;
        }
      }
      states.set(node.id, checked === 0 ? 'false' : checked === total ? 'true' : 'mixed');
      return { total, checked };
    };
    for (const node of this.nodes()) walk(node);
    return states;
  });

  protected checkedState(node: TreeNode): CheckedState {
    return this.checkedStates().get(node.id) ?? 'false';
  }

  protected toggleExpanded(node: TreeNode): void {
    const open = this.expanded();
    this.expanded.set(
      open.includes(node.id) ? open.filter((id) => id !== node.id) : [...open, node.id],
    );
  }

  protected select(node: TreeNode): void {
    this.focusedId.set(node.id);
    if (node.disabled) return;
    const current = this.selected();
    if (this.checkboxes()) {
      const ids = leafIds(node);
      const idSet = new Set(ids);
      this.selected.set(
        this.checkedState(node) === 'true'
          ? current.filter((id) => !idSet.has(id))
          : [...new Set([...current, ...ids])],
      );
    } else if (this.selectionMode() === 'multiple') {
      this.selected.set(
        current.includes(node.id) ? current.filter((id) => id !== node.id) : [...current, node.id],
      );
    } else {
      this.selected.set([node.id]);
    }
  }

  protected onKeydown(event: KeyboardEvent, id: string): void {
    // Read current state: a second key can arrive before the template re-renders.
    const visible = this.visible();
    const index = visible.findIndex((f) => f.node.id === id);
    const item = visible[index];
    if (!item) return;
    const rtl = resolveDirection(this.el.nativeElement) === 'rtl';
    const key =
      rtl && event.key === 'ArrowRight'
        ? 'ArrowLeft'
        : rtl && event.key === 'ArrowLeft'
          ? 'ArrowRight'
          : event.key;
    let target: TreeNode | undefined;
    switch (key) {
      case 'ArrowDown':
        target = visible[index + 1]?.node;
        break;
      case 'ArrowUp':
        target = visible[index - 1]?.node;
        break;
      case 'Home':
        target = visible[0]?.node;
        break;
      case 'End':
        target = visible.at(-1)?.node;
        break;
      case 'ArrowRight':
        if (item.hasChildren && !item.expanded) this.toggleExpanded(item.node);
        else if (item.expanded) target = visible[index + 1]?.node;
        break;
      case 'ArrowLeft':
        if (item.expanded) this.toggleExpanded(item.node);
        else target = item.parent ?? undefined;
        break;
      case 'Enter':
      case ' ':
        this.select(item.node);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (target) this.focusNode(target.id);
  }

  /** Focuses the node in the tab order. */
  focus(): void {
    const id = this.tabId();
    if (id) this.focusNode(id);
  }

  /** In a windowed tree, scrolls so the node is inside the rendered window (it may not exist yet). */
  private scrollIntoWindow(id: string): void {
    const viewport = this.virtualHeight();
    if (viewport <= 0) return;
    const list = this.el.nativeElement.querySelector<HTMLElement>('.list');
    const index = this.visible().findIndex((f) => f.node.id === id);
    if (!list || index < 0) return;
    const h = this.itemHeight();
    const top = index * h;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + h > list.scrollTop + viewport) list.scrollTop = top + h - viewport;
    this.scrollTop.set(Math.floor(list.scrollTop / h) * h);
  }

  private focusNode(id: string): void {
    this.focusedId.set(id);
    this.scrollIntoWindow(id);
    const element = () =>
      Array.from(this.el.nativeElement.querySelectorAll<HTMLElement>('[role="treeitem"]')).find(
        (li) => li.dataset['id'] === id,
      );
    const found = element();
    if (found) found.focus();
    // A key can target a node the template has not rendered yet.
    else afterNextRender(() => element()?.focus(), { injector: this.injector });
  }
}
