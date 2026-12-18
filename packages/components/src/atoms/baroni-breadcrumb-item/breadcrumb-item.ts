import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

/**
 * `<baroni-breadcrumb-item>` is one step in a `<baroni-breadcrumb>` trail: a link to a parent page, or the current page.
 *
 * @summary One breadcrumb step: a link, or the current page (aria-current=page). Draws the separator before itself.
 *
 * @attr href - Link to the page. Without it the item is plain text.
 * @attr current - Marks the current page (aria-current="page"). baroni-breadcrumb sets it on the last item when no item has it.
 * @attr icon - Icon name shown before the label, such as `home`.
 * @attr target - Passed to the link.
 * @attr rel - Passed to the link.
 *
 * @slot - The label.
 *
 * @csspart separator - The chevron before the item (hidden on the first item).
 * @csspart link - The link, or the text span of the current page.
 */
export class BaroniBreadcrumbItem extends BaroniElement {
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
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-breadcrumb-gap);
        min-inline-size: 0;
        font-size: var(--baroni-breadcrumb-font-size);
        line-height: var(--baroni-breadcrumb-line-height);
        color: var(--baroni-breadcrumb-text-default);
      }
      :host(:first-child) [part='separator'] {
        display: none;
      }
      [part='separator'] {
        display: inline-flex;
        color: var(--baroni-breadcrumb-separator-default);
        font-size: var(--baroni-breadcrumb-separator-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='link'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-breadcrumb-icon-gap);
        min-inline-size: 0;
        border-radius: var(--baroni-breadcrumb-radius);
        color: inherit;
        text-decoration: none;
        white-space: nowrap;
      }
      a[part='link']:hover {
        color: var(--baroni-breadcrumb-text-hover);
        text-decoration: underline;
      }
      :host([current]) [part='link'] {
        color: var(--baroni-breadcrumb-text-current);
        font-weight: var(--baroni-breadcrumb-current-font-weight);
      }
      .label {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .icon {
        display: inline-flex;
        font-size: var(--baroni-breadcrumb-icon-size);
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
    const content = html`${this.icon ? html`<span class="icon"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}<span
        class="label"
        ><slot></slot
      ></span>`;
    const link = this.href
      ? html`<a
          part="link"
          href=${this.href}
          target=${this.target || nothing}
          rel=${this.rel || nothing}
          aria-current=${this.current ? 'page' : nothing}
          >${content}</a
        >`
      : html`<span part="link" aria-current=${this.current ? 'page' : nothing}>${content}</span>`;
    return html`<span part="separator" aria-hidden="true"><baroni-icon name="chevron-right" size="inherit" flip-rtl></baroni-icon></span>${link}`;
  }
}

defineElement('baroni-breadcrumb-item', BaroniBreadcrumbItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-breadcrumb-item': BaroniBreadcrumbItem;
  }
}
