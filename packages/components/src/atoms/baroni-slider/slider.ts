import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { renderTicks, tickStyles } from '../../shared/slider-ticks.js';
import '../baroni-icon/icon.js'; // error icon

let nextId = 0;

/**
 * `<baroni-slider>` picks a number in a range by dragging a thumb, with its label, help and error text.
 * Built on a native `<input type="range">`, so keyboard, touch and screen reader support come from the browser.
 *
 * @summary Range input with label, optional value display, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr value - Current value. Default: the middle of the range, like the native input.
 * @attr min - Minimum. Default 0.
 * @attr max - Maximum. Default 100.
 * @attr step - Step between values. Default 1.
 * @attr name - Name used when the form is submitted.
 * @attr show-value - Shows the current value next to the label.
 * @attr help-text - Hint shown under the slider and linked with aria-describedby.
 * @attr error-text - Error message. When set, the slider is invalid and the message is shown with an icon.
 * @attr tick-step - Draws a tick mark every this many units, from min to max (decorative; at most 101 marks). Default 0 (none).
 * @attr tick-labels - Shows the value (formatted with valueFormatter) under each tick mark.
 * @attr disabled - Not changeable, not focusable, not submitted.
 *
 * @csspart label - The `<label>`.
 * @csspart value - The value display (`<output>`), with show-value.
 * @csspart control - The native `<input type="range">`.
 * @csspart ticks - The row of tick marks, with tick-step.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While the value changes (native, composed).
 * @fires change - When the user commits a value (re-dispatched from the native input).
 */
export class BaroniSlider extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    name: { reflect: true },
    showValue: { type: Boolean, attribute: 'show-value' },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    tickStep: { type: Number, attribute: 'tick-step' },
    tickLabels: { type: Boolean, attribute: 'tick-labels' },
    disabled: { type: Boolean, reflect: true },
    formDisabled: { state: true },
  };

  declare label: string;
  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare name: string;
  declare showValue: boolean;
  declare helpText: string;
  declare errorText: string;
  declare tickStep: number;
  declare tickLabels: boolean;
  declare disabled: boolean;
  declare formDisabled: boolean;

  /** Formats the value for the display and for screen readers (aria-valuetext), for example `(v) => \`${v}%\``. */
  valueFormatter: ((value: number) => string) | null = null;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-slider-${nextId++}`;
  #defaultValue: number | null = null;

  static override styles = [
    BaroniElement.baseStyles,
    tickStyles,
    css`
      :host {
        --_fill: var(--baroni-slider-track-fill);
        --_rest: var(--baroni-slider-track-default);
        --_thumb-border: var(--baroni-slider-thumb-border);
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      :host([disabled]) {
        --_fill: var(--baroni-slider-track-disabled);
        --_rest: var(--baroni-slider-track-disabled);
        --_thumb-border: var(--baroni-slider-thumb-border-disabled);
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: var(--baroni-input-gap);
      }
      [part='label'],
      [part='value'] {
        color: var(--baroni-input-color-label);
        font-size: var(--baroni-input-label-font-size);
        line-height: var(--baroni-input-label-line-height);
        font-weight: var(--baroni-input-label-font-weight);
      }
      [part='value'] {
        font-variant-numeric: tabular-nums;
      }
      :host([disabled]) [part='label'],
      :host([disabled]) [part='value'] {
        color: var(--baroni-input-color-text-disabled);
      }
      [part='control'] {
        --_dir: to right;
        appearance: none;
        display: block;
        inline-size: 100%;
        block-size: var(--baroni-slider-height);
        margin: 0;
        background: none;
        cursor: pointer;
      }
      :host(:dir(rtl)) [part='control'] {
        --_dir: to left;
      }
      [part='control']:disabled {
        cursor: not-allowed;
      }
      [part='control']:focus-visible {
        outline: none;
      }
      /* Track: filled from the start up to the value (--_pct is set from the value). */
      [part='control']::-webkit-slider-runnable-track {
        block-size: var(--baroni-slider-track-height);
        border-radius: var(--baroni-slider-radius);
        background: linear-gradient(var(--_dir), var(--_fill) var(--_pct), var(--_rest) var(--_pct));
      }
      [part='control']::-moz-range-track {
        block-size: var(--baroni-slider-track-height);
        border-radius: var(--baroni-slider-radius);
        background: linear-gradient(var(--_dir), var(--_fill) var(--_pct), var(--_rest) var(--_pct));
      }
      [part='control']::-webkit-slider-thumb {
        appearance: none;
        box-sizing: border-box;
        inline-size: var(--baroni-slider-thumb-size);
        block-size: var(--baroni-slider-thumb-size);
        margin-block-start: calc((var(--baroni-slider-track-height) - var(--baroni-slider-thumb-size)) / 2);
        border: var(--baroni-slider-thumb-border-width) solid var(--_thumb-border);
        border-radius: var(--baroni-slider-radius);
        background: var(--baroni-slider-thumb-background);
      }
      [part='control']::-moz-range-thumb {
        box-sizing: border-box;
        inline-size: var(--baroni-slider-thumb-size);
        block-size: var(--baroni-slider-thumb-size);
        border: var(--baroni-slider-thumb-border-width) solid var(--_thumb-border);
        border-radius: var(--baroni-slider-radius);
        background: var(--baroni-slider-thumb-background);
      }
      [part='control']:focus-visible::-webkit-slider-thumb {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='control']:focus-visible::-moz-range-thumb {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      :host([error-text]:not([error-text=''])) {
        --_thumb-border: var(--baroni-input-color-border-invalid);
      }
      [part='help'],
      [part='error'] {
        margin: 0;
        font-size: var(--baroni-input-help-font-size);
        line-height: var(--baroni-input-help-line-height);
      }
      [part='help'] {
        color: var(--baroni-input-color-help);
      }
      [part='error'] {
        display: flex;
        gap: var(--baroni-input-gap);
        color: var(--baroni-input-color-error);
      }
      [part='error'] baroni-icon {
        font-size: var(--baroni-input-icon-size-sm); margin-block: calc((var(--baroni-input-help-line-height) - var(--baroni-input-icon-size-sm)) / 2);
      }
      @media (forced-colors: active) {
        [part='control']::-webkit-slider-runnable-track {
          background: CanvasText;
        }
        [part='control']::-moz-range-track {
          background: CanvasText;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.value = NaN;
    this.name = '';
    this.showValue = false;
    this.helpText = '';
    this.errorText = '';
    this.tickStep = 0;
    this.tickLabels = false;
    this.disabled = false;
    this.formDisabled = false;
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const attr = this.getAttribute('value');
    this.#defaultValue = attr === null ? null : Number(attr);
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  get validity(): ValidityState {
    return this.#internals.validity;
  }
  get validationMessage(): string {
    return this.#internals.validationMessage;
  }
  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }
  formResetCallback(): void {
    this.value = this.#defaultValue ?? NaN;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = Number(state);
  }

  /** The value clamped to the range and snapped to the step, as the native input does. Missing value = the middle. */
  #clamped(): number {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Number.isFinite(this.max) && this.max >= min ? this.max : Math.max(min, 100);
    const step = this.step > 0 ? this.step : 1;
    let v = Number.isFinite(this.value) ? this.value : min + (max - min) / 2;
    v = Math.min(max, Math.max(min, v));
    v = min + Math.round((v - min) / step) * step;
    return Math.min(max, Number(v.toFixed(10)));
  }

  #text(v: number): string {
    return this.valueFormatter ? this.valueFormatter(v) : String(v);
  }

  #onInput = (e: Event): void => {
    this.value = Number((e.target as HTMLInputElement).value);
  };

  #onChange = (e: Event): void => {
    this.value = Number((e.target as HTMLInputElement).value);
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-slider> needs a label.', this);
    }
  }

  protected override updated(): void {
    const input = this.renderRoot.querySelector('input');
    if (!input) return;
    const v = this.#clamped();
    if (input.value !== String(v)) input.value = String(v);
    this.#internals.setFormValue(this.disabled ? null : String(v));
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const v = this.#clamped();
    const span = this.max - this.min;
    const pct = span > 0 ? ((v - this.min) / span) * 100 : 0;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    return html`
      <div class="head">
        <label part="label" for=${id}>${this.label}</label>
        ${this.showValue ? html`<output part="value" for=${id} aria-hidden="true">${this.#text(v)}</output>` : nothing}
      </div>
      <input
        part="control"
        type="range"
        id=${id}
        style="--_pct: ${pct}%"
        min=${this.min}
        max=${this.max}
        step=${this.step}
        .value=${String(v)}
        ?disabled=${this.disabled || this.formDisabled}
        aria-invalid=${invalid ? 'true' : nothing}
        aria-describedby=${describedBy || nothing}
        aria-valuetext=${this.valueFormatter ? this.#text(v) : nothing}
        @input=${this.#onInput}
        @change=${this.#onChange}
      />
      ${renderTicks(this.min, this.max, this.tickStep, this.tickLabels, (n) => this.#text(n))}
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-slider', BaroniSlider);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-slider': BaroniSlider;
  }
}
