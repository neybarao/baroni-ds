import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js'; // error icon

export type TextareaSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/**
 * `<baroni-textarea>` is a multi-line text input with its label, help text and error text.
 *
 * @summary Multi-line text input with label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required: placeholder is never the label.
 * @attr value - Current value.
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr placeholder - Example of the expected input. Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - The field must be filled. Adds a marker to the label.
 * @attr disabled - Not editable, not focusable, not submitted.
 * @attr readonly - Not editable, still focusable and submitted.
 * @attr autocomplete - Passed to the native textarea.
 * @attr rows - Visible lines of text. Default 3.
 * @attr resize - `vertical` (default) or `none`.
 * @attr minlength - Minimum length (native validation).
 * @attr maxlength - Maximum length (native validation).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input.
 * @csspart control - The native `<textarea>`.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - On every change of the value (native, composed).
 * @fires change - When the value is committed (re-dispatched from the native textarea).
 */
export class BaroniTextarea extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    value: {},
    name: { reflect: true },
    size: { reflect: true },
    placeholder: {},
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    autocomplete: {},
    rows: { type: Number },
    resize: { reflect: true },
    minlength: { type: Number },
    maxlength: { type: Number },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
  };

  declare label: string;
  declare value: string;
  declare name: string;
  declare size: TextareaSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare autocomplete: string | undefined;
  declare rows: number;
  declare resize: 'vertical' | 'none';
  declare minlength: number | undefined;
  declare maxlength: number | undefined;
  declare requiredLabel: string;
  declare formDisabled: boolean;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-textarea-${nextId++}`;
  #defaultValue = '';

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_height: var(--baroni-input-height-md);
        --_padding: var(--baroni-input-padding-inline-md);
        --_font-size: var(--baroni-input-font-size-md);
        --_line-height: var(--baroni-input-line-height-md);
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
      }
      :host([size='lg']) {
        --_height: var(--baroni-input-height-lg);
        --_padding: var(--baroni-input-padding-inline-lg);
        --_font-size: var(--baroni-input-font-size-lg);
        --_line-height: var(--baroni-input-line-height-lg);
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
        min-block-size: var(--_height);
        padding-inline: var(--_padding);
        padding-block: var(--baroni-input-padding-block);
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
        resize: vertical;
      }
      :host([resize='none']) [part='control'] { resize: none; }
      [part='control']::placeholder { color: var(--baroni-input-color-placeholder); opacity: 1; }
      [part='control']:disabled { cursor: not-allowed; }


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
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.name = '';
    this.size = 'md';
    this.placeholder = '';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.requiredLabel = 'required';
    this.rows = 3;
    this.resize = 'vertical';
    this.formDisabled = false;
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue = this.getAttribute('value') ?? '';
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
    if (typeof state === 'string') this.value = state;
  }

  get #input(): HTMLTextAreaElement | null {
    return this.renderRoot?.querySelector('textarea') ?? null;
  }

  #onInput = (e: Event): void => {
    this.value = (e.target as HTMLTextAreaElement).value;
  };

  #onChange = (): void => {
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-textarea> needs a label.', this);
    }
  }

  protected override updated(): void {
    const input = this.#input;
    if (!input) return;
    if (input.value !== this.value) input.value = this.value ?? '';
    this.#internals.setFormValue(this.disabled ? null : this.value);
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (!input.validity.valid) this.#internals.setValidity(input.validity, input.validationMessage, input);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    return html`
      <label part="label" for=${id}
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</label
      >
      <div part="field" @click=${() => this.#input?.focus()}>
        <textarea
          part="control"
          id=${id}
          .value=${this.value ?? ''}
          name=${this.name || nothing}
          rows=${this.rows}
          placeholder=${this.placeholder || nothing}
          ?required=${this.required}
          ?disabled=${this.disabled || this.formDisabled}
          ?readonly=${this.readonly}
          autocomplete=${(this.autocomplete as AutoFill | undefined) ?? nothing}
          minlength=${this.minlength ?? nothing}
          maxlength=${this.maxlength ?? nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          @input=${this.#onInput}
          @change=${this.#onChange}
        ></textarea>
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-textarea', BaroniTextarea);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-textarea': BaroniTextarea;
  }
}
