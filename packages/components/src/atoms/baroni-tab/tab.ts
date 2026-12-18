import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

let count = 0;

/**
 * `<baroni-tab>` is one tab in a `<baroni-tabs>` list. It shows the panel whose `name` matches its `panel`.
 *
 * @summary One tab of a tab list (role=tab). Selection, focus and keyboard are handled by baroni-tabs.
 *
 * @attr panel - Name of the `baroni-tab-panel` this tab shows.
 * @attr icon - Icon name shown before the label.
 * @attr disabled - The tab can't be selected and is skipped by the arrow keys.
 * @attr selected - Set by baroni-tabs. Reflects.
 *
 * @slot - The label.
 *
 * @csspart base - Wrapper of the icon and label.
 * @csspart indicator - The line under the selected tab.
 */
export class BaroniTab extends BaroniElement {
  static override properties = {
    panel: { reflect: true },
    icon: {},
    disabled: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
  };

  declare panel: string;
  declare icon: string;
  declare disabled: boolean;
  declare selected: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        position: relative;
        display: inline-flex;
        flex: none;
        align-items: center;
        block-size: var(--baroni-tabs-tab-height);
        padding-inline: var(--baroni-tabs-tab-padding-inline);
        border-radius: var(--baroni-tabs-tab-radius) var(--baroni-tabs-tab-radius) 0 0;
        color: var(--baroni-tabs-tab-text-default);
        font-size: var(--baroni-tabs-tab-font-size);
        line-height: var(--baroni-tabs-tab-line-height);
        font-weight: var(--baroni-tabs-tab-font-weight);
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        outline: none;
        transition: color var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      :host(:hover) {
        color: var(--baroni-tabs-tab-text-hover);
      }
      :host([selected]) {
        color: var(--baroni-tabs-tab-text-selected);
      }
      :host([disabled]) {
        color: var(--baroni-tabs-tab-text-disabled);
        cursor: not-allowed;
      }
      :host(:focus-visible) {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-tabs-tab-icon-gap);
      }
      .icon {
        display: inline-flex;
        font-size: var(--baroni-tabs-tab-icon-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='indicator'] {
        position: absolute;
        inset-inline: 0;
        inset-block-end: 0;
        block-size: var(--baroni-tabs-tab-indicator-width);
        background: var(--baroni-tabs-tab-indicator-selected);
        transform: scaleX(0);
        transition: transform var(--baroni-motion-duration-md) var(--baroni-motion-easing-standard);
      }
      :host([selected]) [part='indicator'] {
        transform: none;
      }
      @media (forced-colors: active) {
        [part='indicator'] {
          background: Highlight;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.panel = '';
    this.icon = '';
    this.disabled = false;
    this.selected = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'tab');
    if (!this.id) this.id = `baroni-tab-${++count}`;
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('selected')) this.setAttribute('aria-selected', String(this.selected));
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  override render() {
    return html`<span part="base"
        >${this.icon ? html`<span class="icon"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}<slot></slot></span
      ><span part="indicator"></span>`;
  }
}

defineElement('baroni-tab', BaroniTab);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tab': BaroniTab;
  }
}
