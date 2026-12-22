import { css, html, nothing, svg, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniSideNavItem } from '../../atoms/baroni-side-nav-item/side-nav-item.js';
import '../../atoms/baroni-icon/icon.js';

let nextId = 0;

/**
 * `<baroni-side-nav-group>` groups links of a `<baroni-side-nav>` under a label. With `collapsible` the label is a
 * button that shows and hides the links (disclosure pattern); a group that holds the current page starts open.
 *
 * @summary Group of side navigation links: a label, or a disclosure button (collapsible) with aria-expanded.
 *
 * @attr label - The group's label. It also names its list of links.
 * @attr collapsible - Makes the label a button that shows and hides the links.
 * @attr expanded - With `collapsible`: the links are shown. Set automatically when the group holds the current page.
 * @attr icon - With `collapsible`: icon shown before the label, such as `folder`.
 *
 * @slot - `baroni-side-nav-item` elements.
 *
 * @csspart label - The group label (a button when collapsible).
 * @csspart list - The list of links.
 *
 * @fires baroni-toggle - A collapsible group was opened or closed. `detail` = { expanded }.
 */
export class BaroniSideNavGroup extends BaroniElement {
  static override properties = {
    label: {},
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    icon: {},
  };

  declare label: string;
  declare collapsible: boolean;
  declare expanded: boolean;
  declare icon: string;
  #id = `baroni-side-nav-group-${nextId++}`;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        margin-block-start: var(--baroni-side-nav-group-gap);
      }
      :host(:first-child) {
        margin-block-start: 0;
      }
      .heading {
        display: block;
        padding-block: var(--baroni-side-nav-gap) var(--baroni-side-nav-item-gap);
        padding-inline: var(--baroni-side-nav-padding-inline);
        color: var(--baroni-side-nav-text-group);
        font-size: var(--baroni-side-nav-group-font-size);
        line-height: var(--baroni-side-nav-group-line-height);
        font-weight: var(--baroni-side-nav-group-font-weight);
      }
      button[part='label'] {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: var(--baroni-side-nav-gap);
        inline-size: 100%;
        min-block-size: var(--baroni-side-nav-item-height);
        padding-inline: var(--baroni-side-nav-padding-inline);
        border-radius: var(--baroni-side-nav-radius);
        color: var(--baroni-side-nav-text-default);
        font-size: var(--baroni-side-nav-font-size);
        line-height: var(--baroni-side-nav-line-height);
        cursor: pointer;
      }
      button[part='label']:hover {
        background: var(--baroni-side-nav-background-hover);
        color: var(--baroni-side-nav-text-hover);
      }
      button[part='label']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(var(--baroni-focus-ring-width) * -1);
      }
      .icon,
      .chevron {
        display: inline-flex;
        flex: none;
        inline-size: var(--baroni-side-nav-icon-size);
        block-size: var(--baroni-side-nav-icon-size);
        font-size: var(--baroni-side-nav-icon-size);
        color: var(--baroni-side-nav-icon-default);
      }
      .chevron svg {
        inline-size: 100%;
        block-size: 100%;
        transition: transform var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      :host([expanded]) .chevron svg {
        transform: rotate(180deg);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      .text {
        flex: 1 1 auto;
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='list'] {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-side-nav-item-gap);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      :host([collapsible]) [part='list'] {
        padding-block-start: var(--baroni-side-nav-item-gap);
      }
      :host([collapsible]) ::slotted(baroni-side-nav-item) {
        /* Links line up with the group label text: past the icon and the gap. */
        --_link-start: calc(var(--baroni-side-nav-padding-inline) + var(--baroni-side-nav-icon-size) + var(--baroni-side-nav-gap));
      }
      [part='list'][hidden] {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.collapsible = false;
    this.expanded = false;
    this.icon = '';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'listitem');
  }

  get items(): BaroniSideNavItem[] {
    return [...this.children].filter((c): c is BaroniSideNavItem => c instanceof BaroniSideNavItem);
  }

  /** Opens the group when it holds the current page. */
  #sync = () => {
    if (this.collapsible && this.items.some((i) => i.current)) this.expanded = true;
  };

  protected override updated(changed: PropertyValues<this>) {
    if (changed.has('collapsible')) this.#sync();
  }

  #toggle() {
    this.expanded = !this.expanded;
    this.dispatchEvent(new CustomEvent('baroni-toggle', { bubbles: true, composed: true, detail: { expanded: this.expanded } }));
  }

  override render() {
    const id = this.#id;
    const chevron = svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const label = this.collapsible
      ? html`<button part="label" type="button" id="${id}-label" aria-expanded=${String(this.expanded)} aria-controls="${id}-list" @click=${this.#toggle}>
          ${this.icon ? html`<span class="icon" aria-hidden="true"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}
          <span class="text">${this.label}</span>
          <span class="chevron" aria-hidden="true">${chevron}</span>
        </button>`
      : html`<span part="label" class="heading" id="${id}-label">${this.label}</span>`;
    return html`${label}
      <div part="list" role="list" id="${id}-list" aria-labelledby="${id}-label" ?hidden=${this.collapsible && !this.expanded}>
        <slot @slotchange=${this.#sync}></slot>
      </div>`;
  }
}

defineElement('baroni-side-nav-group', BaroniSideNavGroup);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-side-nav-group': BaroniSideNavGroup;
  }
}
