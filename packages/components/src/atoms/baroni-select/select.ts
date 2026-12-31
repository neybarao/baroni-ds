import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js'; // chevron and error icon

export type SelectSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/**
 * `<baroni-select>` lets people pick one option from a list, using the native `<select>`
 * (so the option list is the platform's own, also on mobile). Put `<option>` and `<optgroup>`
 * elements inside it; they are copied into the shadow root and kept in sync.
 *
 * @summary Native dropdown with label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required: placeholder is never the label.
 * @attr value - Value of the selected option.
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr placeholder - Text shown while nothing is selected (an empty, unselectable first option). Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - An option must be selected. Adds a marker to the label.
 * @attr disabled - Not changeable, not focusable, not submitted.
 * @attr autocomplete - Passed to the native select.
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input.
 * @csspart control - The native `<select>`.
 * @csspart chevron - The chevron icon at the end of the field.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @slot - `<option>` and `<optgroup>` elements. They are copied into the native select.
 *
 * @fires input - When the selection changes (native, composed).
 * @fires change - When the selection changes (re-dispatched from the native select).
 */
export class BaroniSelect extends BaroniElement {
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
    autocomplete: {},
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
    options: { state: true },
  };

  declare label: string;
  declare value: string;
  declare name: string;
  declare size: SelectSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare autocomplete: string | undefined;
  declare requiredLabel: string;
  declare formDisabled: boolean;
  /** @internal Copies of the light-DOM options. */
  declare options: Node[];

  readonly #internals: ElementInternals;
  readonly #id = `baroni-select-${nextId++}`;
  #defaultValue = '';

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_height: var(--baroni-input-height-md);
        --_icon: var(--baroni-input-icon-size-md);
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
        --_icon: var(--baroni-input-icon-size-sm);
        --_padding: var(--baroni-input-padding-inline-sm);
        --_font-size: var(--baroni-input-font-size-sm);
        --_line-height: var(--baroni-input-line-height-sm);
      }
      :host([size='lg']) {
        --_height: var(--baroni-input-height-lg);
        --_icon: var(--baroni-input-icon-size-lg);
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
        position: relative;
        display: flex;
        align-items: center;
        block-size: var(--_height);
        border: var(--baroni-input-border-width) solid var(--_border);
        border-radius: var(--baroni-input-radius);
        background: var(--baroni-input-color-background);
        color: var(--baroni-input-color-text);
        cursor: pointer;
        transition-property: border-color, box-shadow;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      /* The ring is drawn on the box, so it surrounds the chevron too. */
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
        appearance: none;
        align-self: stretch;
        padding-inline-start: var(--_padding);
        padding-inline-end: calc(var(--_padding) + var(--_icon) + var(--baroni-input-gap));
        border-radius: var(--baroni-input-radius);
        cursor: inherit;
      }
      :host([data-empty]) [part='control'] { color: var(--baroni-input-color-placeholder); }
      [part='control'] option { color: var(--baroni-input-color-text); }
      [part='control']:disabled { cursor: not-allowed; }
      [part='chevron'] {
        position: absolute;
        inset-inline-end: var(--_padding);
        font-size: var(--_icon);
        color: var(--baroni-input-color-icon);
        pointer-events: none;
      }
      :host([disabled]) [part='chevron'] { color: var(--baroni-input-color-text-disabled); }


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
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.options = [];
    this.#internals = this.attachInternals();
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

  #observer?: MutationObserver;

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue = this.getAttribute('value') ?? '';
    this.#copyOptions();
    this.#observer = new MutationObserver((records) => {
      if (records.some((r) => r.target !== this || r.type === 'childList')) this.#copyOptions();
    });
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  /** Native options cannot be slotted into a select, so the light-DOM ones are copied. */
  #copyOptions(): void {
    this.options = [...this.children]
      .filter((n) => n instanceof HTMLOptionElement || n instanceof HTMLOptGroupElement)
      .map((n) => n.cloneNode(true));
    if (!this.value && !this.placeholder && !this.hasAttribute('value')) {
      const first = this.querySelector('option:checked, option');
      if (first) this.value = (first as HTMLOptionElement).value;
    }
  }

  get #input(): HTMLSelectElement | null {
    return this.renderRoot?.querySelector('select') ?? null;
  }

  #onInput = (e: Event): void => {
    this.value = (e.target as HTMLSelectElement).value;
  };

  #onChange = (): void => {
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-select> needs a label.', this);
    }
  }

  protected override updated(): void {
    const input = this.#input;
    if (!input) return;
    if (input.value !== this.value) input.value = this.value ?? '';
    this.toggleAttribute('data-empty', !input.value);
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
      <div part="field">
        <select
          part="control"
          id=${id}
          ?required=${this.required}
          ?disabled=${this.disabled || this.formDisabled}
          autocomplete=${(this.autocomplete as AutoFill | undefined) ?? nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          @input=${this.#onInput}
          @change=${this.#onChange}
        >
          ${this.placeholder ? html`<option value="" disabled hidden>${this.placeholder}</option>` : nothing}${this.options}
        </select>
        <baroni-icon part="chevron" name="chevron-down" size="inherit"></baroni-icon>
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-select', BaroniSelect);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-select': BaroniSelect;
  }
}
