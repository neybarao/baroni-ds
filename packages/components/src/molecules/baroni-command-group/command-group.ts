import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-command-item/command-item.js';
import type { BaroniCommandItem } from '../../atoms/baroni-command-item/command-item.js';

/**
 * `<baroni-command-group>` groups related items of a `<baroni-command-menu>` under a label.
 *
 * @summary Labeled group of command menu items (role=group); hidden while none of its items match the search.
 *
 * @attr label - The group's label. It also names the group for screen readers.
 *
 * @slot - baroni-command-item elements.
 *
 * @csspart label - The visible label.
 */
export class BaroniCommandGroup extends BaroniElement {
  static override properties = {
    label: {},
  };

  declare label: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='label'] {
        padding-block: var(--baroni-command-menu-group-padding-block) var(--baroni-command-menu-list-padding);
        padding-inline: var(--baroni-command-menu-item-padding-inline);
        color: var(--baroni-command-menu-text-group);
        font-size: var(--baroni-command-menu-group-font-size);
        line-height: var(--baroni-command-menu-group-line-height);
        font-weight: var(--baroni-command-menu-group-font-weight);
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'group');
  }

  override updated() {
    if (this.label) this.setAttribute('aria-label', this.label);
    else this.removeAttribute('aria-label');
  }

  /** The items of the group. */
  get items(): BaroniCommandItem[] {
    return [...this.querySelectorAll('baroni-command-item')];
  }

  override render() {
    return html`<div part="label" aria-hidden="true">${this.label}</div><slot></slot>`;
  }
}

defineElement('baroni-command-group', BaroniCommandGroup);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-command-group': BaroniCommandGroup;
  }
}
