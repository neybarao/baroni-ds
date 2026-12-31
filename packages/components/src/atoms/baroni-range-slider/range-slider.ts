import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { renderTicks, tickStyles } from '../../shared/slider-ticks.js';
import '../baroni-icon/icon.js'; // error icon

let nextId = 0;

/**
 * `<baroni-range-slider>` picks a range (a start and an end value) with two thumbs on one track.
 * Built on two native `<input type="range">` laid over each other, so each thumb keeps the browser's slider role,
 * keyboard, touch and screen reader support.
 *
 * @summary Two-thumb slider for a range, with label, value display, help and error text. Form-associated.
 *
 * @attr label - Visible label of the group. Required.
 * @attr value-start - Start of the range. Default: the minimum.
 * @attr value-end - End of the range. Default: the maximum.
 * @attr min - Minimum. Default 0.
 * @attr max - Maximum. Default 100.
 * @attr step - Step between values. Default 1.
 * @attr name - Name used when the form is submitted; the start and the end are sent as two entries with this name.
 * @attr show-value - Shows the range next to the label.
 * @attr start-label - Name of the start thumb. Default "Minimum".
 * @attr end-label - Name of the end thumb. Default "Maximum".
 * @attr help-text - Hint shown under the slider and linked with aria-describedby.
 * @attr error-text - Error message. When set, the slider is invalid and the message is shown with an icon.
 * @attr tick-step - Draws a tick mark every this many units, from min to max (decorative; at most 101 marks). Default 0 (none).
 * @attr tick-labels - Shows the value (formatted with valueFormatter) under each tick mark.
 * @attr disabled - Not changeable, not focusable, not submitted.
 *
 * @csspart label - The group label.
 * @csspart value - The range display, with show-value.
 * @csspart track - The track drawn under both inputs.
 * @csspart control - Each native `<input type="range">`.
 * @csspart ticks - The row of tick marks, with tick-step.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While a thumb moves.
 * @fires change - When the user commits a value.
 */
export class BaroniRangeSlider extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    valueStart: { type: Number, attribute: 'value-start' },
    valueEnd: { type: Number, attribute: 'value-end' },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    name: { reflect: true },
    showValue: { type: Boolean, attribute: 'show-value' },
    startLabel: { attribute: 'start-label' },
    endLabel: { attribute: 'end-label' },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    tickStep: { type: Number, attribute: 'tick-step' },
    tickLabels: { type: Boolean, attribute: 'tick-labels' },
    disabled: { type: Boolean, reflect: true },
    formDisabled: { state: true },
    _top: { state: true },
  };

  declare label: string;
  declare valueStart: number;
  declare valueEnd: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare name: string;
  declare showValue: boolean;
  declare startLabel: string;
  declare endLabel: string;
  declare helpText: string;
  declare errorText: string;
  declare tickStep: number;
  declare tickLabels: boolean;
  declare disabled: boolean;
  declare formDisabled: boolean;
  /** Thumb drawn on top when both sit on the same value. */
  declare _top: 'start' | 'end';

  /** Formats a value for the display and for screen readers (aria-valuetext), for example `(v) => \`$${v}\``. */
  valueFormatter: ((value: number) => string) | null = null;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-range-slider-${nextId++}`;
  #defaults: [number, number] = [NaN, NaN];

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
        appearance: none;
        display: block;
        inline-size: 100%;
        block-size: var(--baroni-slider-height);
        margin: 0;
        background: none;
        cursor: pointer;
      }
      [part='control']:disabled {
        cursor: not-allowed;
      }
      [part='control']:focus-visible {
        outline: none;
      }
      /* Track pseudo-elements keep their size; the colors are drawn by [part='track'] under both inputs. */
      [part='control']::-webkit-slider-runnable-track {
        block-size: var(--baroni-slider-track-height);
        border-radius: var(--baroni-slider-radius);
      }
      [part='control']::-moz-range-track {
        block-size: var(--baroni-slider-track-height);
        border-radius: var(--baroni-slider-radius);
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
      .range {
        position: relative;
        display: grid;
        block-size: var(--baroni-slider-height);
      }
      [part='track'] {
        --_dir: to right;
        align-self: center;
        grid-area: 1 / 1;
        block-size: var(--baroni-slider-track-height);
        border-radius: var(--baroni-slider-radius);
        background: linear-gradient(
          var(--_dir),
          var(--_rest) var(--_a),
          var(--_fill) var(--_a),
          var(--_fill) var(--_b),
          var(--_rest) var(--_b)
        );
      }
      :host(:dir(rtl)) [part='track'] {
        --_dir: to left;
      }
      /* Both inputs sit on the track; only their thumbs take the pointer. */
      .range [part='control'] {
        grid-area: 1 / 1;
        position: relative;
        pointer-events: none;
      }
      .range [part='control']::-webkit-slider-runnable-track {
        background: none;
      }
      .range [part='control']::-moz-range-track {
        background: none;
      }
      .range [part='control']::-webkit-slider-thumb {
        pointer-events: auto;
      }
      .range [part='control']::-moz-range-thumb {
        pointer-events: auto;
      }
      .range [part='control'].top {
        z-index: 1;
      }
      @media (forced-colors: active) {
        [part='track'] {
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
    this.valueStart = NaN;
    this.valueEnd = NaN;
    this.name = '';
    this.showValue = false;
    this.startLabel = 'Minimum';
    this.endLabel = 'Maximum';
    this.helpText = '';
    this.errorText = '';
    this.tickStep = 0;
    this.tickLabels = false;
    this.disabled = false;
    this.formDisabled = false;
    this._top = 'end';
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const a = this.getAttribute('value-start');
    const b = this.getAttribute('value-end');
    this.#defaults = [a === null ? NaN : Number(a), b === null ? NaN : Number(b)];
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
    [this.valueStart, this.valueEnd] = this.#defaults;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  get #lo() {
    return Number.isFinite(this.min) ? this.min : 0;
  }
  get #hi() {
    return Number.isFinite(this.max) && this.max >= this.#lo ? this.max : Math.max(this.#lo, 100);
  }

  /** Clamps to the range and snaps to the step, like the native input. */
  #snap(v: number, fallback: number): number {
    const min = this.#lo;
    const max = this.#hi;
    const step = this.step > 0 ? this.step : 1;
    let x = Number.isFinite(v) ? v : fallback;
    x = Math.min(max, Math.max(min, x));
    x = min + Math.round((x - min) / step) * step;
    return Math.min(max, Number(x.toFixed(10)));
  }

  /** Start and end, snapped, with start never after end. */
  get #values(): [number, number] {
    const a = this.#snap(this.valueStart, this.#lo);
    const b = this.#snap(this.valueEnd, this.#hi);
    return a <= b ? [a, b] : [b, b];
  }

  #text(v: number): string {
    return this.valueFormatter ? this.valueFormatter(v) : String(v);
  }

  #read(which: 'start' | 'end', input: HTMLInputElement) {
    const [a, b] = this.#values;
    let v = Number(input.value);
    // A thumb stops at the other one.
    if (which === 'start' && v > b) v = b;
    if (which === 'end' && v < a) v = a;
    input.value = String(v);
    if (which === 'start') this.valueStart = v;
    else this.valueEnd = v;
    this._top = which;
  }

  #onInput = (which: 'start' | 'end') => (e: Event) => this.#read(which, e.target as HTMLInputElement);

  #onChange = (which: 'start' | 'end') => (e: Event) => {
    this.#read(which, e.target as HTMLInputElement);
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-range-slider> needs a label.', this);
    }
  }

  protected override updated(): void {
    const [a, b] = this.#values;
    const inputs = this.renderRoot.querySelectorAll('input');
    if (inputs.length === 2) {
      if (inputs[0].value !== String(a)) inputs[0].value = String(a);
      if (inputs[1].value !== String(b)) inputs[1].value = String(b);
    }
    if (this.disabled || !this.name) this.#internals.setFormValue(null);
    else {
      const fd = new FormData();
      fd.append(this.name, String(a));
      fd.append(this.name, String(b));
      this.#internals.setFormValue(fd);
    }
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, inputs[0]);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const [a, b] = this.#values;
    const span = this.#hi - this.#lo;
    const pct = (v: number) => (span > 0 ? ((v - this.#lo) / span) * 100 : 0);
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    const dis = this.disabled || this.formDisabled;
    // When both thumbs meet, keep on top the one that can still move by pointer.
    const top = a === b ? (b >= this.#hi ? 'start' : a <= this.#lo ? 'end' : this._top) : this._top;
    const input = (which: 'start' | 'end', v: number, name: string) => html`<input
      part="control"
      type="range"
      class=${top === which ? 'top' : ''}
      min=${this.#lo}
      max=${this.#hi}
      step=${this.step}
      .value=${String(v)}
      ?disabled=${dis}
      aria-label=${name}
      aria-invalid=${invalid ? 'true' : nothing}
      aria-describedby=${describedBy || nothing}
      aria-valuetext=${this.valueFormatter ? this.#text(v) : nothing}
      @input=${this.#onInput(which)}
      @change=${this.#onChange(which)}
    />`;
    return html`
      <div role="group" aria-labelledby="${id}-label" style="display: contents">
        <div class="head">
          <span part="label" id="${id}-label">${this.label}</span>
          ${this.showValue ? html`<output part="value" aria-hidden="true">${this.#text(a)} – ${this.#text(b)}</output>` : nothing}
        </div>
        <div class="range">
          <div part="track" style="--_a: ${pct(a)}%; --_b: ${pct(b)}%"></div>
          ${input('start', a, this.startLabel)} ${input('end', b, this.endLabel)}
        </div>
        ${renderTicks(this.#lo, this.#hi, this.tickStep, this.tickLabels, (n) => this.#text(n))}
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-range-slider', BaroniRangeSlider);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-range-slider': BaroniRangeSlider;
  }
}
