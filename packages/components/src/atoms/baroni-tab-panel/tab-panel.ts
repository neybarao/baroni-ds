import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

let count = 0;

/**
 * `<baroni-tab-panel>` holds the content of one tab in `<baroni-tabs>`. Only the selected tab's panel is shown.
 *
 * @summary Content of one tab (role=tabpanel), shown when its tab is selected.
 *
 * @attr name - Matches the `panel` attribute of its `baroni-tab`.
 * @attr active - Set by baroni-tabs when its tab is selected. Reflects.
 *
 * @slot - Panel content.
 *
 * @csspart base - Wrapper of the content.
 */
export class BaroniTabPanel extends BaroniElement {
  static override properties = {
    name: { reflect: true },
    active: { type: Boolean, reflect: true },
  };

  declare name: string;
  declare active: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: none;
      }
      :host([active]) {
        display: block;
      }
      :host(:focus-visible) {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='base'] {
        padding-block-start: var(--baroni-tabs-panel-padding);
      }
    `,
  ];

  constructor() {
    super();
    this.name = '';
    this.active = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'tabpanel');
    if (!this.id) this.id = `baroni-tab-panel-${++count}`;
    // Reachable with Tab so keyboard users can get to content that has no focusable element (APG tabs pattern).
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
  }

  override render() {
    return html`<div part="base"><slot></slot></div>`;
  }
}

defineElement('baroni-tab-panel', BaroniTabPanel);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tab-panel': BaroniTabPanel;
  }
}
