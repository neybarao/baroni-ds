import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type MenuItemVariant = 'default' | 'danger';
export type MenuItemType = 'normal' | 'checkbox' | 'radio';

/**
 * `<baroni-menu-item>` is one action inside a `<baroni-dropdown-menu>`.
 *
 * @summary One action in a dropdown menu: optional icon, danger variant, checkbox or radio item, or a link.
 *
 * @attr value - Value sent with the menu's `baroni-select` event. Defaults to the item's text.
 * @attr variant - `default` or `danger` (destructive actions such as Delete).
 * @attr icon - Icon name shown before the text (normal items).
 * @attr disabled - Shown dimmed, skipped by the keyboard, cannot be chosen.
 * @attr type - `normal` (default), `checkbox` (an option that is on or off) or `radio` (one choice among the radio items with the same `name`).
 * @attr checked - Whether a checkbox or radio item is on. Reflects; the menu toggles it when the item is chosen.
 * @attr name - Groups radio items: choosing one turns off the others with the same name in the menu.
 * @attr href - Makes the item a link: choosing it opens the address (after `baroni-select`, unless canceled).
 * @attr target - With `href`: `_blank` opens the address in a new tab.
 *
 * @slot - Item text.
 * @slot start - Content before the text (replaces `icon`).
 * @slot end - Content after the text, such as a keyboard shortcut hint.
 *
 * @csspart base - The item row.
 * @csspart label - Wrapper of the text.
 * @csspart indicator - The checkbox or radio mark of a checkable item.
 */
export class BaroniMenuItem extends BaroniElement {
  static override properties = {
    value: {},
    variant: { reflect: true },
    icon: {},
    disabled: { type: Boolean, reflect: true },
    type: { reflect: true },
    checked: { type: Boolean, reflect: true },
    name: { reflect: true },
    href: {},
    target: {},
    submenu: { type: Boolean, attribute: false },
  };

  declare value: string;
  declare variant: MenuItemVariant;
  declare icon: string;
  declare disabled: boolean;
  declare type: MenuItemType;
  declare checked: boolean;
  declare name: string;
  declare href: string;
  declare target: string;
  /** Set by a nested `baroni-dropdown-menu` when this item is its trigger: shows a chevron after the text. */
  declare submenu: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_fg: var(--baroni-menu-item-text-default);
        --_bg: var(--baroni-menu-item-background-default);
        --_fg-hover: var(--baroni-menu-item-text-hover);
        --_bg-hover: var(--baroni-menu-item-background-hover);
        --_icon: var(--baroni-menu-item-icon-default);
        display: block;
        outline: none;
        border-radius: var(--baroni-menu-item-radius);
        cursor: default;
      }
      :host([variant='danger']) {
        --_fg: var(--baroni-menu-item-danger-text-default);
        --_bg: var(--baroni-menu-item-danger-background-default);
        --_fg-hover: var(--baroni-menu-item-danger-text-hover);
        --_bg-hover: var(--baroni-menu-item-danger-background-hover);
        --_icon: var(--baroni-menu-item-danger-text-default);
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-menu-item-gap);
        min-block-size: var(--baroni-menu-item-height);
        padding-inline: var(--baroni-menu-item-padding-inline);
        border-radius: inherit;
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--baroni-menu-item-font-size);
        line-height: var(--baroni-menu-item-line-height);
        white-space: nowrap;
        transition-property: background-color, color;
        transition-duration: var(--baroni-motion-duration-xs);
      }
      /* A submenu item stays highlighted while its submenu is open. */
      :host(:focus) [part='base'],
      :host([aria-expanded='true']) [part='base'] {
        background: var(--_bg-hover);
        color: var(--_fg-hover);
      }
      :host([disabled]) [part='base'] {
        --_icon: var(--baroni-menu-item-text-disabled);
        background: var(--baroni-menu-item-background-default);
        color: var(--baroni-menu-item-text-disabled);
      }
      [part='label'] {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .icon {
        display: inline-flex;
        color: var(--_icon);
        font-size: var(--baroni-menu-item-icon-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      :host([checked]) [part='indicator'] {
        color: var(--baroni-menu-item-indicator-checked);
      }
      .chevron {
        display: inline-flex;
        margin-inline-end: calc(var(--baroni-menu-item-gap) / -2);
        color: var(--_icon);
        font-size: var(--baroni-menu-item-icon-size);
      }
      :host(:dir(rtl)) .chevron {
        transform: scaleX(-1);
      }
      ::slotted([slot='end']) {
        color: var(--baroni-color-text-tertiary);
      }
      @media (forced-colors: active) {
        :host(:focus) [part='base'] {
          outline: var(--baroni-focus-ring-width) solid Highlight;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.variant = 'default';
    this.icon = '';
    this.disabled = false;
    this.type = 'normal';
    this.checked = false;
    this.name = '';
    this.href = '';
    this.target = '';
    this.submenu = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  get #checkable() {
    return this.type === 'checkbox' || this.type === 'radio';
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('type') || changed.has('checked')) {
      this.setAttribute('role', this.type === 'checkbox' ? 'menuitemcheckbox' : this.type === 'radio' ? 'menuitemradio' : 'menuitem');
      if (this.#checkable) this.setAttribute('aria-checked', String(this.checked));
      else this.removeAttribute('aria-checked');
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  /** The value sent when the item is chosen: `value`, or the item's text. */
  get selectedValue(): string {
    return this.value || (this.textContent ?? '').trim();
  }

  override render() {
    const indicator = this.type === 'checkbox' ? (this.checked ? 'checkbox' : 'checkbox-blank') : this.checked ? 'radio-checked' : 'radio';
    const start = this.#checkable
      ? html`<span part="indicator" class="icon" aria-hidden="true"><baroni-icon name=${indicator} size="inherit"></baroni-icon></span>`
      : this.icon
        ? html`<span class="icon"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>`
        : nothing;
    return html`<span part="base"
      ><slot name="start">${start}</slot
      ><span part="label"><slot></slot></span><slot name="end"></slot
      >${this.submenu
        ? html`<span class="chevron" aria-hidden="true"><baroni-icon name="chevron-right" size="inherit"></baroni-icon></span>`
        : nothing}</span
    >`;
  }
}

defineElement('baroni-menu-item', BaroniMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-menu-item': BaroniMenuItem;
  }
}
