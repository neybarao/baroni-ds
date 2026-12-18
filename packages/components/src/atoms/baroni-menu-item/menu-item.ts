import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type MenuItemVariant = 'default' | 'danger';

/**
 * `<baroni-menu-item>` is one action inside a `<baroni-dropdown-menu>`.
 *
 * @summary One action in a dropdown menu, with an optional icon and a danger variant.
 *
 * @attr value - Value sent with the menu's `baroni-select` event. Defaults to the item's text.
 * @attr variant - `default` or `danger` (destructive actions such as Delete).
 * @attr icon - Icon name shown before the text.
 * @attr disabled - Shown dimmed, skipped by the keyboard, cannot be chosen.
 *
 * @slot - Item text.
 * @slot start - Content before the text (replaces `icon`).
 * @slot end - Content after the text, such as a keyboard shortcut hint.
 *
 * @csspart base - The item row.
 * @csspart label - Wrapper of the text.
 */
export class BaroniMenuItem extends BaroniElement {
  static override properties = {
    value: {},
    variant: { reflect: true },
    icon: {},
    disabled: { type: Boolean, reflect: true },
  };

  declare value: string;
  declare variant: MenuItemVariant;
  declare icon: string;
  declare disabled: boolean;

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
      :host(:focus) [part='base'] {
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
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'menuitem');
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  override updated(changed: PropertyValues<this>) {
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
    return html`<span part="base"
      ><slot name="start">${this.icon ? html`<span class="icon"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}</slot
      ><span part="label"><slot></slot></span><slot name="end"></slot
    ></span>`;
  }
}

defineElement('baroni-menu-item', BaroniMenuItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-menu-item': BaroniMenuItem;
  }
}
