import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniTreeItem } from '../../atoms/baroni-tree-item/tree-item.js';

export type TreeSelection = 'none' | 'single';

/**
 * `<baroni-tree>` shows nested items that expand and collapse, such as folders and files (WAI-ARIA tree pattern).
 * One tab stop: Up and Down move between visible items, Right expands or moves to the first child, Left collapses or
 * moves to the parent, Home and End go to the first and last item, `*` expands every sibling, and typing a letter
 * jumps to the next item that starts with it.
 *
 * @summary Hierarchical list (role=tree) of baroni-tree-item elements with expand/collapse, keyboard navigation and optional single selection.
 *
 * @attr label - Accessible name of the tree. Required (translate it).
 * @attr selection - `none` (default): Enter and clicks expand or collapse parents and fire baroni-activate. `single`: they also select the item.
 * @attr value - With `selection="single"`: value of the selected item. Setting it selects that item.
 *
 * @slot - `baroni-tree-item` elements (the top level).
 *
 * @csspart tree - The tree container.
 *
 * @fires baroni-activate - An item was clicked or activated with Enter or Space. `detail` = { item, value }.
 * @fires baroni-selection-change - With `selection="single"`, the selected item changed. `detail` = { item, value }.
 * @fires baroni-toggle - An item was expanded or collapsed (bubbles from the item). `detail` = { expanded }.
 */
export class BaroniTree extends BaroniElement {
  static override properties = {
    label: {},
    selection: { reflect: true },
    value: {},
  };

  declare label: string;
  declare selection: TreeSelection;
  declare value: string;

  #typed = '';
  #typedAt = 0;
  #observer = new MutationObserver(() => this.#sync());

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.selection = 'none';
    this.value = '';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['expanded', 'selected', 'disabled', 'value', 'label'] });
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('click', this.#onClick);
    this.addEventListener('focusin', this.#onFocusIn);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }

  /** Every item, in document order. */
  get items(): BaroniTreeItem[] {
    return [...this.querySelectorAll('baroni-tree-item')].filter((i): i is BaroniTreeItem => i instanceof BaroniTreeItem);
  }

  /** Items whose parents are all expanded, in order. */
  get visibleItems(): BaroniTreeItem[] {
    return this.items.filter((i) => {
      for (let p = i.parentElement; p && p !== this; p = p.parentElement) if (p instanceof BaroniTreeItem && !p.expanded) return false;
      return true;
    });
  }

  /** The selected item, if any. */
  get selectedItem(): BaroniTreeItem | null {
    return this.items.find((i) => i.selected) ?? null;
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('value') && this.selection === 'single') {
      // The first render keeps items authored with `selected` unless a value was given.
      const first = changed.get('value') === undefined;
      if (this.value || !first) for (const i of this.items) i.selected = !!this.value && i.key === this.value;
      else this.value = this.selectedItem?.key ?? '';
    }
    if (changed.has('selection') || changed.has('value')) this.#sync();
  }

  #parent(item: BaroniTreeItem): BaroniTreeItem | null {
    const p = item.parentElement;
    return p instanceof BaroniTreeItem ? p : null;
  }

  /** Levels, positions, selection flags and the single tab stop. */
  #sync = () => {
    const items = this.items;
    const single = this.selection === 'single';
    for (const item of items) {
      const siblings = this.#parent(item)?.items ?? [...this.children].filter((c): c is BaroniTreeItem => c instanceof BaroniTreeItem);
      let level = 1;
      for (let p = this.#parent(item); p; p = this.#parent(p)) level++;
      item._level = level;
      item._selectable = single;
      item.setAttribute('aria-setsize', String(siblings.length));
      item.setAttribute('aria-posinset', String(siblings.indexOf(item) + 1));
      if (!single && item.selected) item.selected = false;
    }
    const visible = this.visibleItems;
    const current = visible.find((i) => i.getAttribute('tabindex') === '0') ?? visible.find((i) => i.selected) ?? visible[0];
    this.#setStop(current);
  };

  /**
   * Roving tab stop. Other items get no tabindex at all (not -1): a nested item sits in its parent's shadow tree,
   * and a parent with tabindex -1 would take its children out of the Tab order.
   */
  #setStop(item: BaroniTreeItem | undefined | null) {
    for (const i of this.items) {
      if (i === item) {
        if (i.getAttribute('tabindex') !== '0') i.tabIndex = 0;
      } else if (i.hasAttribute('tabindex')) i.removeAttribute('tabindex');
    }
  }

  #focus(item: BaroniTreeItem | undefined | null) {
    if (!item) return;
    this.#setStop(item);
    item.focus();
  }

  #select(item: BaroniTreeItem) {
    if (this.selection !== 'single' || item.disabled || item.selected) return;
    for (const i of this.items) i.selected = i === item;
    this.value = item.key;
    this.dispatchEvent(new CustomEvent('baroni-selection-change', { bubbles: true, composed: true, detail: { item, value: item.key } }));
  }

  #activate(item: BaroniTreeItem) {
    if (item.disabled) return;
    if (this.selection === 'single') this.#select(item);
    else if (item.items.length) item.toggle();
    this.dispatchEvent(new CustomEvent('baroni-activate', { bubbles: true, composed: true, detail: { item, value: item.key } }));
  }

  #itemFrom(e: Event): BaroniTreeItem | null {
    for (const n of e.composedPath()) if (n instanceof BaroniTreeItem) return n;
    return null;
  }

  #onFocusIn = (e: FocusEvent) => {
    const item = e.target instanceof BaroniTreeItem ? e.target : null;
    if (item) this.#setStop(item);
  };

  #onClick = (e: MouseEvent) => {
    const item = this.#itemFrom(e);
    if (!item) return;
    // Clicks inside an item's own row only (not on a child item, which is a separate target).
    const onToggle = e.composedPath().some((n) => n instanceof HTMLElement && n.hasAttribute('data-toggle'));
    this.#focus(item);
    if (onToggle) item.toggle();
    else this.#activate(item);
  };

  #onKeyDown = (e: KeyboardEvent) => {
    const item = e.target instanceof BaroniTreeItem ? e.target : null;
    if (!item || e.altKey || e.ctrlKey || e.metaKey) return;
    const visible = this.visibleItems;
    const i = visible.indexOf(item);
    const rtl = this.matches(':dir(rtl)');
    const key = rtl && e.key === 'ArrowRight' ? 'ArrowLeft' : rtl && e.key === 'ArrowLeft' ? 'ArrowRight' : e.key;
    const kids = item.items.length > 0;
    switch (key) {
      case 'ArrowDown':
        this.#focus(visible[i + 1]);
        break;
      case 'ArrowUp':
        this.#focus(visible[i - 1]);
        break;
      case 'Home':
        this.#focus(visible[0]);
        break;
      case 'End':
        this.#focus(visible[visible.length - 1]);
        break;
      case 'ArrowRight':
        if (kids && !item.expanded) item.toggle(true);
        else if (kids) this.#focus(item.items[0]);
        break;
      case 'ArrowLeft':
        if (kids && item.expanded) item.toggle(false);
        else this.#focus(this.#parent(item));
        break;
      case 'Enter':
      case ' ':
        this.#activate(item);
        break;
      case '*':
        for (const s of this.#parent(item)?.items ?? [...this.children].filter((c): c is BaroniTreeItem => c instanceof BaroniTreeItem)) s.toggle(true);
        break;
      default:
        if (e.key.length === 1 && e.key.trim()) {
          this.#typeAhead(e.key, visible, i);
          break;
        }
        return;
    }
    e.preventDefault();
  };

  /** Moves to the next visible item whose label starts with the typed letters. */
  #typeAhead(char: string, visible: BaroniTreeItem[], from: number) {
    const now = Date.now();
    this.#typed = now - this.#typedAt < 500 ? this.#typed + char.toLowerCase() : char.toLowerCase();
    this.#typedAt = now;
    const start = this.#typed.length > 1 ? from : from + 1;
    for (let k = 0; k < visible.length; k++) {
      const cand = visible[(start + k) % visible.length];
      if (cand.label.toLowerCase().startsWith(this.#typed)) return this.#focus(cand);
    }
  }

  override render() {
    return html`<div part="tree" role="tree" aria-label=${this.label}><slot @slotchange=${this.#sync}></slot></div>`;
  }
}

defineElement('baroni-tree', BaroniTree);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tree': BaroniTree;
  }
}
