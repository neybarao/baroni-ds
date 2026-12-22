import { css, html, nothing, svg, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

/**
 * `<baroni-tree-item>` is one item of a `<baroni-tree>`. Nest items inside it to give it children; it then shows an
 * expand chevron. The tree handles focus, the keyboard and selection.
 *
 * @summary One tree item (role=treeitem): label, optional icon, nested child items that expand and collapse.
 *
 * @attr label - The item's text. It is also its accessible name.
 * @attr icon - Icon name shown before the label, such as `folder`.
 * @attr expanded - Shows the child items. Only meaningful when the item has children.
 * @attr selected - Marks the item as selected (with the tree's `selection`).
 * @attr disabled - Can be focused but not selected, expanded or collapsed.
 * @attr value - Identifies the item in events and in the tree's `value`. Defaults to the label.
 *
 * @slot - Child `baroni-tree-item` elements.
 * @slot end - Content at the end of the row, such as a count badge. Keep it non-interactive.
 *
 * @csspart row - The visible row (chevron, icon, label).
 * @csspart toggle - The expand chevron (decorative; the keyboard path is Right and Left).
 * @csspart icon - The item icon.
 * @csspart label - The label.
 * @csspart group - The container of the child items.
 *
 * @fires baroni-toggle - The item was expanded or collapsed by the person. `detail` = { expanded }.
 */
export class BaroniTreeItem extends BaroniElement {
  static override properties = {
    label: {},
    icon: {},
    expanded: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    value: {},
    _level: { state: true },
    _hasChildren: { state: true },
    _selectable: { state: true },
  };

  declare label: string;
  declare icon: string;
  declare expanded: boolean;
  declare selected: boolean;
  declare disabled: boolean;
  declare value: string;
  declare _level: number;
  declare _hasChildren: boolean;
  declare _selectable: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        outline: none;
        font-size: var(--baroni-tree-font-size);
        line-height: var(--baroni-tree-line-height);
        color: var(--baroni-tree-text-default);
      }
      [part='row'] {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: var(--baroni-tree-gap);
        min-block-size: var(--baroni-tree-row-height);
        padding-inline: calc(var(--baroni-tree-padding-inline) + (var(--_level, 1) - 1) * var(--baroni-tree-indent)) var(--baroni-tree-padding-inline);
        border-radius: var(--baroni-tree-radius);
        background: var(--baroni-tree-background-default);
        cursor: pointer;
        user-select: none;
      }
      [part='row']:hover {
        background: var(--baroni-tree-background-hover);
      }
      :host([selected]) [part='row'] {
        background: var(--baroni-tree-background-selected);
        color: var(--baroni-tree-text-selected);
        font-weight: var(--baroni-tree-selected-font-weight);
      }
      :host([selected]) [part='row']:hover {
        background: var(--baroni-tree-background-selected-hover);
      }
      :host(:focus-visible) [part='row'] {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(var(--baroni-focus-ring-width) * -1);
      }
      :host([disabled]) [part='row'] {
        color: var(--baroni-tree-text-disabled);
        cursor: not-allowed;
      }
      [part='toggle'],
      [part='icon'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--baroni-tree-icon-size);
        block-size: var(--baroni-tree-icon-size);
        color: var(--baroni-tree-icon-default);
        font-size: var(--baroni-tree-icon-size);
      }
      :host([selected]) [part='toggle'],
      :host([selected]) [part='icon'] {
        color: var(--baroni-tree-icon-selected);
      }
      :host([disabled]) [part='toggle'],
      :host([disabled]) [part='icon'] {
        color: var(--baroni-tree-text-disabled);
      }
      [part='toggle'] svg {
        inline-size: 100%;
        block-size: 100%;
        transition: transform var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      :host(:dir(rtl)) [part='toggle'] svg {
        transform: scaleX(-1);
      }
      :host([expanded]) [part='toggle'] svg {
        transform: rotate(90deg);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='label'] {
        flex: 1 1 auto;
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='group'][hidden] {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.icon = '';
    this.expanded = false;
    this.selected = false;
    this.disabled = false;
    this.value = '';
    this._level = 1;
    this._hasChildren = false;
    this._selectable = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'treeitem');
    this.#checkChildren();
  }

  /** Focuses the item. It becomes the tree's tab stop (only the tab stop has a tabindex). */
  override focus(options?: FocusOptions) {
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    super.focus(options);
  }

  /** Child items (direct children only). */
  get items(): BaroniTreeItem[] {
    return [...this.children].filter((c): c is BaroniTreeItem => c instanceof BaroniTreeItem);
  }

  /** The value used in events: `value`, or the label. */
  get key(): string {
    return this.value || this.label;
  }

  #checkChildren = () => {
    this._hasChildren = this.items.length > 0;
  };

  /** Expands or collapses as the person asked, and tells the tree. */
  toggle(force?: boolean) {
    if (this.disabled || !this._hasChildren) return;
    const next = force ?? !this.expanded;
    if (next === this.expanded) return;
    this.expanded = next;
    this.dispatchEvent(new CustomEvent('baroni-toggle', { bubbles: true, composed: true, detail: { expanded: next } }));
  }

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('label')) this.setAttribute('aria-label', this.label);
    if (changed.has('_hasChildren') || changed.has('expanded')) {
      if (this._hasChildren) this.setAttribute('aria-expanded', String(this.expanded));
      else this.removeAttribute('aria-expanded');
    }
    if (changed.has('selected') || changed.has('_selectable')) {
      if (this._selectable) this.setAttribute('aria-selected', String(this.selected));
      else this.removeAttribute('aria-selected');
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
    if (changed.has('_level')) this.setAttribute('aria-level', String(this._level));
  }

  override render() {
    const chevron = svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return html`<div part="row" style="--_level: ${this._level}">
        <span part="toggle" aria-hidden="true" data-toggle>${this._hasChildren ? chevron : nothing}</span>
        ${this.icon ? html`<span part="icon" aria-hidden="true"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}
        <span part="label">${this.label}</span>
        <slot name="end"></slot>
      </div>
      <div part="group" role="group" ?hidden=${!this.expanded || !this._hasChildren}><slot @slotchange=${this.#checkChildren}></slot></div>`;
  }
}

defineElement('baroni-tree-item', BaroniTreeItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tree-item': BaroniTreeItem;
  }
}
