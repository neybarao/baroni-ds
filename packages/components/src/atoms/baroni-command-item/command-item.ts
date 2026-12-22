import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

let count = 0;

/**
 * `<baroni-command-item>` is one action of a `<baroni-command-menu>`.
 *
 * @summary One command menu option: icon, label and keyboard shortcut; filtered by its text, value and keywords.
 *
 * @attr value - Value sent in `baroni-select`. Defaults to the label text.
 * @attr keywords - Extra words that match the search (space-separated), such as synonyms.
 * @attr shortcut - Keyboard shortcut shown at the end, such as `⌘ P`. Shown only; the app handles the keys.
 * @attr icon - Icon name shown before the label, such as `settings`.
 * @attr href - When set, choosing the item goes to this address.
 * @attr disabled - The item is shown but cannot be chosen.
 *
 * @slot - The label.
 *
 * @csspart option - The row.
 * @csspart icon - The icon.
 * @csspart label - The label.
 * @csspart shortcut - The shortcut.
 */
export class BaroniCommandItem extends BaroniElement {
  static override properties = {
    value: {},
    keywords: {},
    shortcut: {},
    icon: {},
    href: {},
    disabled: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
  };

  declare value: string;
  declare keywords: string;
  declare shortcut: string;
  declare icon: string;
  declare href: string;
  declare disabled: boolean;
  /** Set by the command menu on the item under the keyboard or the pointer. */
  declare active: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        font-size: var(--baroni-command-menu-font-size);
        line-height: var(--baroni-command-menu-line-height);
        cursor: pointer;
      }
      :host([hidden]) {
        display: none;
      }
      [part='option'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-command-menu-item-gap);
        min-block-size: var(--baroni-command-menu-item-height);
        padding-inline: var(--baroni-command-menu-item-padding-inline);
        border-radius: var(--baroni-command-menu-item-radius);
        background: var(--baroni-command-menu-background-default);
        color: var(--baroni-command-menu-text-default);
      }
      :host([active]) [part='option'] {
        background: var(--baroni-command-menu-background-active);
        color: var(--baroni-command-menu-text-active);
      }
      :host([disabled]) {
        cursor: default;
      }
      :host([disabled]) [part='option'] {
        background: var(--baroni-command-menu-background-default);
        color: var(--baroni-command-menu-text-disabled);
      }
      [part='icon'] {
        flex: none;
        font-size: var(--baroni-command-menu-icon-size);
        --baroni-icon-color: var(--baroni-command-menu-icon-default);
      }
      :host([disabled]) [part='icon'] {
        --baroni-icon-color: var(--baroni-command-menu-text-disabled);
      }
      [part='label'] {
        flex: 1;
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='shortcut'] {
        flex: none;
        color: var(--baroni-command-menu-text-shortcut);
        font-size: var(--baroni-command-menu-shortcut-font-size);
        font-family: var(--baroni-font-family-mono);
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.keywords = '';
    this.shortcut = '';
    this.icon = '';
    this.href = '';
    this.disabled = false;
    this.active = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!this.id) this.id = `baroni-command-item-${++count}`;
    this.setAttribute('role', 'option');
  }

  override updated() {
    this.setAttribute('aria-selected', String(this.active));
    if (this.disabled) this.setAttribute('aria-disabled', 'true');
    else this.removeAttribute('aria-disabled');
  }

  /** The text the search matches: label, value and keywords. */
  get searchText(): string {
    return `${this.textContent ?? ''} ${this.value} ${this.keywords}`.toLowerCase();
  }

  /** The value sent in `baroni-select`: `value`, or the label text. */
  get selectValue(): string {
    return this.value || (this.textContent ?? '').trim();
  }

  override render() {
    return html`<div part="option">
      ${this.icon ? html`<baroni-icon part="icon" name=${this.icon} aria-hidden="true"></baroni-icon>` : nothing}
      <span part="label"><slot></slot></span>
      ${this.shortcut ? html`<kbd part="shortcut" aria-hidden="true">${this.shortcut}</kbd>` : nothing}
    </div>`;
  }
}

defineElement('baroni-command-item', BaroniCommandItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-command-item': BaroniCommandItem;
  }
}
