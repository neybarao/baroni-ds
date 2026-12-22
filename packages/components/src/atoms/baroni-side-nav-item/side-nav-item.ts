import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

/**
 * `<baroni-side-nav-item>` is one link of a `<baroni-side-nav>`.
 *
 * @summary One side navigation link: icon, label and end content; the current page has aria-current=page.
 *
 * @attr href - Where the link goes.
 * @attr current - Marks the page the person is on (aria-current="page").
 * @attr icon - Icon name shown before the label, such as `home`.
 * @attr target - Passed to the link.
 * @attr rel - Passed to the link.
 *
 * @slot - The label.
 * @slot end - Content after the label, such as a count badge. Keep it non-interactive.
 *
 * @csspart link - The link.
 * @csspart icon - The icon.
 * @csspart label - The label.
 */
export class BaroniSideNavItem extends BaroniElement {
  static override properties = {
    href: {},
    current: { type: Boolean, reflect: true },
    icon: {},
    target: {},
    rel: {},
  };

  declare href: string;
  declare current: boolean;
  declare icon: string;
  declare target: string;
  declare rel: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        font-size: var(--baroni-side-nav-font-size);
        line-height: var(--baroni-side-nav-line-height);
      }
      [part='link'] {
        position: relative;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: var(--baroni-side-nav-gap);
        min-block-size: var(--baroni-side-nav-item-height);
        padding-inline: var(--_link-start, var(--baroni-side-nav-padding-inline)) var(--baroni-side-nav-padding-inline);
        border-radius: var(--baroni-side-nav-radius);
        background: var(--baroni-side-nav-background-default);
        color: var(--baroni-side-nav-text-default);
        text-decoration: none;
      }
      [part='link']:hover {
        background: var(--baroni-side-nav-background-hover);
        color: var(--baroni-side-nav-text-hover);
      }
      [part='link']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(var(--baroni-focus-ring-width) * -1);
      }
      :host([current]) [part='link'] {
        background: var(--baroni-side-nav-background-current);
        color: var(--baroni-side-nav-text-current);
        font-weight: var(--baroni-side-nav-current-font-weight);
      }
      :host([current]) [part='link']::before {
        content: '';
        position: absolute;
        inset-block: var(--baroni-side-nav-gap);
        inset-inline-start: 0;
        inline-size: var(--baroni-side-nav-indicator-width);
        border-radius: var(--baroni-side-nav-indicator-width);
        background: var(--baroni-side-nav-indicator-current);
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        font-size: var(--baroni-side-nav-icon-size);
        color: var(--baroni-side-nav-icon-default);
      }
      :host([current]) [part='icon'] {
        color: var(--baroni-side-nav-icon-current);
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
    `,
  ];

  constructor() {
    super();
    this.href = '';
    this.current = false;
    this.icon = '';
    this.target = '';
    this.rel = '';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'listitem');
  }

  override render() {
    return html`<a
      part="link"
      href=${this.href || nothing}
      target=${this.target || nothing}
      rel=${this.rel || nothing}
      aria-current=${this.current ? 'page' : nothing}
      >${this.icon ? html`<span part="icon" aria-hidden="true"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}<span part="label"
        ><slot></slot></span
      ><slot name="end"></slot
    ></a>`;
  }
}

defineElement('baroni-side-nav-item', BaroniSideNavItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-side-nav-item': BaroniSideNavItem;
  }
}
