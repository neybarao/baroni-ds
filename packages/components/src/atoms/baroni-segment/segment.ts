import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

/**
 * `<baroni-segment>` is one option of a `<baroni-segmented-control>`.
 *
 * @summary One option of a segmented control (role=radio). Selection, focus and keyboard are handled by the control.
 *
 * @attr value - Value the control takes when this segment is selected.
 * @attr icon - Icon name shown before the label (or alone, with `label`).
 * @attr label - Accessible name for an icon-only segment. Also shown as a native tooltip.
 * @attr disabled - The segment can't be selected and is skipped by the arrow keys.
 * @attr checked - Set by the control. Reflects.
 *
 * @slot - The label. Leave it empty for an icon-only segment and set `label`.
 *
 * @csspart base - Wrapper of the icon and label.
 */
export class BaroniSegment extends BaroniElement {
  static override properties = {
    value: { reflect: true },
    icon: {},
    label: {},
    disabled: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
  };

  declare value: string;
  declare icon: string;
  declare label: string;
  declare disabled: boolean;
  declare checked: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: inline-flex;
        flex: 1 0 auto;
        align-items: center;
        justify-content: center;
        block-size: calc(var(--_segmented-height, var(--baroni-segmented-height-md)) - 2 * (var(--baroni-segmented-track-padding) + var(--baroni-segmented-border-width)));
        padding-inline: var(--_segmented-padding, var(--baroni-segmented-padding-inline-md));
        border: var(--baroni-segmented-border-width) solid transparent;
        border-radius: var(--baroni-segmented-segment-radius);
        color: var(--baroni-segmented-text-default);
        font-size: var(--_segmented-font-size, var(--baroni-segmented-font-size-md));
        line-height: var(--_segmented-line-height, var(--baroni-segmented-line-height-md));
        font-weight: var(--baroni-segmented-font-weight);
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        outline: none;
        transition-property: color, background-color, border-color;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      :host(:hover) {
        color: var(--baroni-segmented-text-hover);
      }
      :host([checked]) {
        border-color: var(--baroni-segmented-border-selected);
        background: var(--baroni-segmented-background-selected);
        color: var(--baroni-segmented-text-selected);
      }
      :host([disabled]),
      :host([data-group-disabled]) {
        color: var(--baroni-segmented-text-disabled);
        cursor: not-allowed;
      }
      :host([checked][disabled]),
      :host([checked][data-group-disabled]) {
        border-color: var(--baroni-segmented-text-disabled);
        background: none;
      }
      :host(:focus-visible) {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-segmented-icon-gap);
      }
      .icon {
        display: inline-flex;
        font-size: var(--baroni-segmented-icon-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      @media (forced-colors: active) {
        :host([checked]) {
          border-color: Highlight;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.icon = '';
    this.label = '';
    this.disabled = false;
    this.checked = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'radio');
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('checked')) this.setAttribute('aria-checked', String(this.checked));
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
    if (changed.has('label')) {
      if (this.label) {
        this.setAttribute('aria-label', this.label);
        this.title = this.label;
      } else {
        this.removeAttribute('aria-label');
        this.removeAttribute('title');
      }
    }
  }

  override render() {
    return html`<span part="base"
      >${this.icon ? html`<span class="icon"><baroni-icon name=${this.icon} size="inherit"></baroni-icon></span>` : nothing}<slot></slot
    ></span>`;
  }
}

defineElement('baroni-segment', BaroniSegment);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-segment': BaroniSegment;
  }
}
