import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type NumberFieldSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/** Digits after the decimal point in `n` ("0.25" -> 2), to round away float noise after stepping. */
const decimals = (n: number): number => {
  if (!Number.isFinite(n)) return 0;
  const s = String(n);
  const e = s.match(/e-(\d+)$/);
  if (e) return Number(e[1]);
  return (s.split('.')[1] ?? '').length;
};

/**
 * `<baroni-number-field>` is a text input for numbers with decrease and increase buttons, its label, help and error text.
 * It follows the ARIA spinbutton pattern: arrow keys step, Page Up/Down step ten times, Home/End go to min/max.
 * Typed text is read in the page language ("1,5" in Portuguese), clamped to the range on commit and formatted.
 *
 * @summary Number input with stepper buttons, range, locale formatting, label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr value - Current value. Empty means no value.
 * @attr min - Minimum. Typed values are clamped to it on commit.
 * @attr max - Maximum. Typed values are clamped to it on commit.
 * @attr step - Amount added or removed by the buttons and arrow keys. Default 1.
 * @attr name - Name used when the form is submitted (the plain number, for example "1.5").
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr placeholder - Example of the expected input. Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - A value is needed. Adds a marker to the label.
 * @attr disabled - Not editable, not focusable, not submitted.
 * @attr readonly - Not editable, still focusable and submitted; the buttons are disabled.
 * @attr hide-steppers - Hides the decrease and increase buttons (the keyboard still steps).
 * @attr decrease-label - Name of the decrease button. Default "Decrease" (translate it).
 * @attr increase-label - Name of the increase button. Default "Increase" (translate it).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input and the buttons.
 * @csspart control - The native `<input>` (role spinbutton).
 * @csspart decrease - The decrease button.
 * @csspart increase - The increase button.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While typing (native, composed).
 * @fires change - When a new value is committed: by a button, a key, Enter or leaving the field.
 */
export class BaroniNumberField extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    name: { reflect: true },
    size: { reflect: true },
    placeholder: {},
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    hideSteppers: { type: Boolean, attribute: 'hide-steppers' },
    decreaseLabel: { attribute: 'decrease-label' },
    increaseLabel: { attribute: 'increase-label' },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
    text: { state: true },
  };

  declare label: string;
  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare name: string;
  declare size: NumberFieldSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare hideSteppers: boolean;
  declare decreaseLabel: string;
  declare increaseLabel: string;
  declare requiredLabel: string;
  declare formDisabled: boolean;
  declare text: string;

  /** Intl.NumberFormat options for the displayed text, for example `{ style: 'currency', currency: 'BRL' }` or `{ minimumFractionDigits: 2 }`. */
  formatOptions: Intl.NumberFormatOptions = {};

  readonly #internals: ElementInternals;
  readonly #id = `baroni-number-field-${nextId++}`;
  #defaultValue = NaN;
  #editing = false;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_height: var(--baroni-input-height-md);
        --_padding: var(--baroni-input-padding-inline-md);
        --_font-size: var(--baroni-input-font-size-md);
        --_line-height: var(--baroni-input-line-height-md);
        --_icon: var(--baroni-input-icon-size-md);
        --_border: var(--baroni-input-color-border);
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      :host([size='sm']) {
        --_height: var(--baroni-input-height-sm);
        --_padding: var(--baroni-input-padding-inline-sm);
        --_font-size: var(--baroni-input-font-size-sm);
        --_line-height: var(--baroni-input-line-height-sm);
        --_icon: var(--baroni-input-icon-size-sm);
      }
      :host([size='lg']) {
        --_height: var(--baroni-input-height-lg);
        --_padding: var(--baroni-input-padding-inline-lg);
        --_font-size: var(--baroni-input-font-size-lg);
        --_line-height: var(--baroni-input-line-height-lg);
        --_icon: var(--baroni-input-icon-size-lg);
      }
      :host([error-text]:not([error-text=''])) { --_border: var(--baroni-input-color-border-invalid); }

      [part='label'] {
        color: var(--baroni-input-color-label);
        font-size: var(--baroni-input-label-font-size);
        line-height: var(--baroni-input-label-line-height);
        font-weight: var(--baroni-input-label-font-weight);
      }
      .marker { color: var(--baroni-input-color-error); }

      [part='field'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-input-gap);
        min-block-size: var(--_height);
        padding-inline: var(--_padding);
        border: var(--baroni-input-border-width) solid var(--_border);
        border-radius: var(--baroni-input-radius);
        background: var(--baroni-input-color-background);
        color: var(--baroni-input-color-text);
        cursor: text;
        transition-property: border-color, box-shadow;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      /* The ring is drawn on the box, not on the bare input, so it surrounds the icons too. */
      [part='field']:focus-within {
        border-color: var(--baroni-input-color-border-focus);
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='control']:focus-visible { outline: none; }
      :host([disabled]) [part='field'] {
        cursor: not-allowed;
        background: var(--baroni-input-color-background-disabled);
        color: var(--baroni-input-color-text-disabled);
      }

      [part='control'] {
        flex: 1 1 auto;
        min-inline-size: 0;
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        outline: none;
      }
      [part='control']::placeholder { color: var(--baroni-input-color-placeholder); opacity: 1; }
      [part='control']:disabled { cursor: not-allowed; }

      baroni-icon { font-size: var(--_icon); }

      [part='help'], [part='error'] {
        margin: 0;
        font-size: var(--baroni-input-help-font-size);
        line-height: var(--baroni-input-help-line-height);
      }
      [part='help'] { color: var(--baroni-input-color-help); }
      [part='error'] {
        display: flex;
        gap: var(--baroni-input-gap);
        color: var(--baroni-input-color-error);
      }
      [part='error'] baroni-icon { font-size: var(--baroni-input-icon-size-sm); margin-block: calc((var(--baroni-input-help-line-height) - var(--baroni-input-icon-size-sm)) / 2); }
      :host {
        --_stepper: var(--baroni-number-field-stepper-size-md);
      }
      :host([size='sm']) {
        --_stepper: var(--baroni-number-field-stepper-size-sm);
      }
      :host([size='lg']) {
        --_stepper: var(--baroni-number-field-stepper-size-lg);
      }
      [part='control'] {
        font-variant-numeric: tabular-nums;
      }
      [part='decrease'],
      [part='increase'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--_stepper);
        block-size: var(--_stepper);
        margin-inline: calc(var(--_padding) / -2);
        padding: 0;
        border: 0;
        border-radius: var(--baroni-number-field-stepper-radius);
        background: none;
        color: var(--baroni-number-field-stepper-icon-default);
        cursor: pointer;
      }
      [part='decrease']:hover:not(:disabled),
      [part='increase']:hover:not(:disabled) {
        background: var(--baroni-number-field-stepper-background-hover);
      }
      [part='decrease']:active:not(:disabled),
      [part='increase']:active:not(:disabled) {
        background: var(--baroni-number-field-stepper-background-active);
      }
      [part='decrease']:disabled,
      [part='increase']:disabled {
        color: var(--baroni-number-field-stepper-icon-disabled);
        cursor: not-allowed;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = NaN;
    this.min = NaN;
    this.max = NaN;
    this.step = 1;
    this.name = '';
    this.size = 'md';
    this.placeholder = '';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.hideSteppers = false;
    this.decreaseLabel = 'Decrease';
    this.increaseLabel = 'Increase';
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.text = '';
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const attr = this.getAttribute('value');
    this.#defaultValue = attr === null || attr === '' ? NaN : Number(attr);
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
    this.value = this.#defaultValue;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state === '' ? NaN : Number(state);
  }

  /** Adds `count` steps (negative to remove), clamps, and fires change. Starts from min (or 0) when empty. */
  stepBy(count: number): void {
    if (this.#locked) return;
    const step = this.step > 0 ? this.step : 1;
    const base = Number.isFinite(this.value) ? this.value : Number.isFinite(this.min) ? this.min : 0;
    const start = Number.isFinite(this.value) ? base + count * step : base;
    this.#commit(start);
  }

  get #locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }

  #lang(): string | undefined {
    return (this.closest('[lang]') as HTMLElement | null)?.lang || undefined;
  }

  #format(n: number): string {
    if (!Number.isFinite(n)) return '';
    try {
      return new Intl.NumberFormat(this.#lang(), { useGrouping: false, maximumFractionDigits: 20, ...this.formatOptions }).format(n);
    } catch {
      return String(n);
    }
  }

  /** Reads typed text in the page language: drops group separators, currency signs and spaces. NaN if unreadable. */
  parse(text: string): number {
    const t = text.trim();
    if (!t) return NaN;
    let dec = '.';
    try {
      dec = new Intl.NumberFormat(this.#lang()).formatToParts(1.5).find((p) => p.type === 'decimal')?.value ?? '.';
    } catch {
      /* keep "." */
    }
    const minus = /^[\s\D]*[-\u2212]/.test(t);
    const kept = [...t].filter((ch) => /\d/.test(ch) || ch === dec).join('');
    if (!/\d/.test(kept)) return NaN;
    const n = Number(kept.replace(dec, '.'));
    return Number.isFinite(n) ? (minus ? -n : n) : NaN;
  }

  #clamp(n: number): number {
    let v = n;
    if (Number.isFinite(this.max)) v = Math.min(this.max, v);
    if (Number.isFinite(this.min)) v = Math.max(this.min, v);
    const places = Math.max(decimals(this.step), decimals(this.min), decimals(n));
    return Number(v.toFixed(Math.min(places, 20)));
  }

  #commit(n: number): void {
    const next = Number.isFinite(n) ? this.#clamp(n) : NaN;
    const changed = !Object.is(next, this.value) && !(Number.isNaN(next) && Number.isNaN(this.value));
    this.value = next;
    this.text = this.#format(next);
    const input = this.renderRoot?.querySelector('input');
    if (input) input.value = this.text;
    if (changed) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #focusInput = (e: Event): void => {
    if ((e.target as HTMLElement).closest('button')) return;
    this.renderRoot.querySelector('input')?.focus();
  };

  /** The buttons are out of the tab order; pressing them keeps focus (and the caret) in the input. */
  #keepFocus = (e: Event): void => {
    e.preventDefault();
  };

  #onInput = (e: Event): void => {
    this.#editing = true;
    this.text = (e.target as HTMLInputElement).value;
  };

  /** Leaving the field or Enter: read the text; unreadable text goes back to the last value. */
  #finish = (): void => {
    if (!this.#editing) return;
    this.#editing = false;
    const raw = this.text.trim();
    if (!raw) this.#commit(NaN);
    else {
      const n = this.parse(raw);
      this.#commit(Number.isFinite(n) ? n : this.value);
    }
  };

  #onKeyDown = (e: KeyboardEvent): void => {
    if (this.#locked && e.key !== 'Enter') return;
    const big = 10;
    const keys: Record<string, () => void> = {
      ArrowUp: () => this.stepBy(1),
      ArrowDown: () => this.stepBy(-1),
      PageUp: () => this.stepBy(big),
      PageDown: () => this.stepBy(-big),
      Home: () => Number.isFinite(this.min) && this.#commit(this.min),
      End: () => Number.isFinite(this.max) && this.#commit(this.max),
      Enter: () => this.#finish(),
    };
    const run = keys[e.key];
    if (!run) return;
    if ((e.key === 'Home' && !Number.isFinite(this.min)) || (e.key === 'End' && !Number.isFinite(this.max))) return;
    if (e.key !== 'Enter') {
      e.preventDefault();
      this.#finish();
    }
    run();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-number-field> needs a label.', this);
    }
    if (!this.#editing && (changed.has('value') || changed.has('min') || changed.has('max'))) {
      this.text = this.#format(this.value);
    }
  }

  protected override updated(): void {
    const input = this.renderRoot.querySelector('input');
    if (!input) return;
    if (!this.#editing && input.value !== this.text) input.value = this.text;
    const has = Number.isFinite(this.value);
    this.#internals.setFormValue(this.disabled || !has ? null : String(this.value));
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (this.required && !has && !this.disabled) this.#internals.setValidity({ valueMissing: true }, 'Enter a number.', input);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    const has = Number.isFinite(this.value);
    const locked = this.#locked;
    const atMin = has && Number.isFinite(this.min) && this.value <= this.min;
    const atMax = has && Number.isFinite(this.max) && this.value >= this.max;
    const steppers = !this.hideSteppers;
    return html`
      <label part="label" for=${id}
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</label
      >
      <div part="field" @click=${this.#focusInput}>
        ${steppers
          ? html`<button
              part="decrease"
              type="button"
              tabindex="-1"
              aria-label=${this.decreaseLabel}
              title=${this.decreaseLabel}
              aria-controls=${id}
              ?disabled=${locked || atMin}
              @mousedown=${this.#keepFocus}
              @click=${() => this.stepBy(-1)}
            >
              <baroni-icon name="remove" size="inherit"></baroni-icon>
            </button>`
          : nothing}
        <input
          part="control"
          id=${id}
          type="text"
          role="spinbutton"
          inputmode="decimal"
          autocomplete="off"
          .value=${this.text}
          placeholder=${this.placeholder || nothing}
          ?required=${this.required}
          ?disabled=${this.disabled || this.formDisabled}
          ?readonly=${this.readonly}
          aria-valuenow=${has ? this.value : nothing}
          aria-valuetext=${has ? this.text : nothing}
          aria-valuemin=${Number.isFinite(this.min) ? this.min : nothing}
          aria-valuemax=${Number.isFinite(this.max) ? this.max : nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          @input=${this.#onInput}
          @change=${(e: Event) => {
            e.stopPropagation();
            this.#finish();
          }}
          @blur=${this.#finish}
          @keydown=${this.#onKeyDown}
        />
        ${steppers
          ? html`<button
              part="increase"
              type="button"
              tabindex="-1"
              aria-label=${this.increaseLabel}
              title=${this.increaseLabel}
              aria-controls=${id}
              ?disabled=${locked || atMax}
              @mousedown=${this.#keepFocus}
              @click=${() => this.stepBy(1)}
            >
              <baroni-icon name="add" size="inherit"></baroni-icon>
            </button>`
          : nothing}
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-number-field', BaroniNumberField);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-number-field': BaroniNumberField;
  }
}
