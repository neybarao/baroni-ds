import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

/**
 * `<baroni-radio>` is one option of a `<baroni-radio-group>`. Use it only inside a group:
 * the group owns the name, the value, validation and keyboard navigation.
 *
 * @summary One option of a radio group, with its label.
 *
 * @attr label - Visible label. Required.
 * @attr value - Value the group takes when this option is selected.
 * @attr checked - Whether this option is selected. Set by the group; set `value` on the group instead.
 * @attr disabled - This option cannot be selected.
 * @attr size - `sm`, `md` or `lg`. Set by the group's `size`.
 *
 * @csspart control - The native `<input type="radio">`, drawn as the circle.
 * @csspart dot - The dot shown when selected.
 * @csspart label - The `<label>`.
 *
 * @fires change - When the user selects this option (bubbles to the group).
 */
export class BaroniRadio extends BaroniElement {
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    value: { reflect: true },
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    size: { reflect: true },
    groupDisabled: { state: true },
    focusable: { state: true },
    position: { state: true },
    setSize: { state: true },
    invalid: { state: true },
  };

  declare label: string;
  declare value: string;
  declare checked: boolean;
  declare disabled: boolean;
  declare size: 'sm' | 'md' | 'lg' | undefined;
  /** @internal Set by the group. */
  declare groupDisabled: boolean;
  /** @internal Roving tabindex, set by the group. */
  declare focusable: boolean;
  /** @internal aria-posinset, set by the group. */
  declare position: number;
  /** @internal aria-setsize, set by the group. */
  declare setSize: number;
  /** @internal Set by the group when it is invalid. */
  declare invalid: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_box: var(--baroni-choice-size-md);
        --_font-size: var(--baroni-choice-label-font-size-md);
        --_line-height: var(--baroni-choice-label-line-height-md);
        --_border: var(--baroni-choice-color-border);
        display: block;
        min-inline-size: 0;
      }
      :host([size='sm']) {
        --_box: var(--baroni-choice-size-sm);
        --_font-size: var(--baroni-choice-label-font-size-sm);
        --_line-height: var(--baroni-choice-label-line-height-sm);
      }
      :host([size='lg']) {
        --_box: var(--baroni-choice-size-lg);
        --_font-size: var(--baroni-choice-label-font-size-lg);
        --_line-height: var(--baroni-choice-label-line-height-lg);
      }
      :host([data-invalid]) { --_border: var(--baroni-choice-color-border-invalid); }

      .row {
        display: flex;
        align-items: flex-start;
        gap: var(--baroni-choice-gap);
        min-block-size: var(--baroni-choice-min-height);
      }
      .box {
        position: relative;
        display: grid;
        flex: none;
        block-size: max(var(--_line-height), var(--baroni-choice-min-height));
        align-items: center;
        justify-items: center;
      }
      [part='control'] {
        appearance: none;
        display: block;
        inline-size: var(--_box);
        block-size: var(--_box);
        margin: 0;
        border: var(--baroni-choice-border-width) solid var(--_border);
        border-radius: var(--baroni-radius-full);
        background: var(--baroni-choice-color-background);
        cursor: pointer;
        transition-property: background-color, border-color;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      [part='control']:hover { background: var(--baroni-choice-color-background-hover); }
      [part='control']:checked {
        border-color: var(--baroni-choice-color-border-checked);
        background: var(--baroni-choice-color-background-checked);
      }
      [part='control']:checked:hover { background: var(--baroni-choice-color-background-checked-hover); }
      [part='control']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='control']:disabled {
        cursor: not-allowed;
        border-color: var(--baroni-choice-color-border-disabled);
        background: var(--baroni-choice-color-background-disabled);
      }
      [part='dot'] {
        position: absolute;
        inline-size: var(--baroni-choice-radio-dot-size);
        block-size: var(--baroni-choice-radio-dot-size);
        border-radius: var(--baroni-radius-full);
        background: var(--baroni-choice-color-mark);
        pointer-events: none;
        visibility: hidden;
      }
      :host([checked]) [part='dot'] { visibility: visible; }
      :host([disabled]) [part='dot'], :host([data-group-disabled]) [part='dot'] { background: var(--baroni-choice-color-mark-disabled); }

      [part='label'] {
        color: var(--baroni-choice-color-label);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        padding-block: calc((max(var(--_line-height), var(--baroni-choice-min-height)) - var(--_line-height)) / 2);
        cursor: pointer;
      }
      :host([disabled]) [part='label'], :host([data-group-disabled]) [part='label'] {
        color: var(--baroni-choice-color-label-disabled);
        cursor: not-allowed;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.groupDisabled = false;
    this.focusable = true;
    this.position = 0;
    this.setSize = 0;
    this.invalid = false;
  }

  #onChange = (): void => {
    this.checked = true;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override updated(): void {
    this.toggleAttribute('data-invalid', this.invalid);
    this.toggleAttribute('data-group-disabled', this.groupDisabled);
    const input = this.renderRoot.querySelector('input');
    if (input) input.checked = this.checked;
  }

  protected override render() {
    return html`
      <div class="row">
        <span class="box">
          <input
            part="control"
            type="radio"
            id="control"
            .checked=${this.checked}
            ?disabled=${this.disabled || this.groupDisabled}
            tabindex=${this.focusable ? 0 : -1}
            aria-posinset=${this.position || ''}
            aria-setsize=${this.setSize || ''}
            @change=${this.#onChange}
          />
          <span part="dot" aria-hidden="true"></span>
        </span>
        <label part="label" for="control">${this.label}</label>
      </div>
    `;
  }
}

defineElement('baroni-radio', BaroniRadio);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-radio': BaroniRadio;
  }
}
