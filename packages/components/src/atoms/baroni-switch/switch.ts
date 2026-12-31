import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js'; // error icon

export type SwitchSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/**
 * `<baroni-switch>` turns a setting on or off right away, with its label, help text and error text.
 * Use a checkbox instead when the choice only applies after the form is submitted.
 *
 * @summary On/off switch with label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr checked - Whether the switch is on.
 * @attr value - Value submitted with the form when on. Default "on".
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`.
 * @attr help-text - Hint shown under the label and linked with aria-describedby.
 * @attr error-text - Error message. When set, the checkbox is invalid and the message is shown with an icon.
 * @attr required - Must be on to submit the form. Adds a marker to the label.
 * @attr disabled - Not changeable, not focusable, not submitted.
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart control - The native `<input type="checkbox" role="switch">`, drawn as the track.
 * @csspart thumb - The round thumb that slides along the track.
 * @csspart label - The `<label>`.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - When the user toggles the switch (native, composed).
 * @fires change - When the user toggles the switch (re-dispatched from the native input).
 */
export class BaroniSwitch extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    checked: { type: Boolean, reflect: true },
    value: {},
    name: { reflect: true },
    size: { reflect: true },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
  };

  declare label: string;
  declare checked: boolean;
  declare value: string;
  declare name: string;
  declare size: SwitchSize;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare requiredLabel: string;
  declare formDisabled: boolean;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-switch-${nextId++}`;
  #defaultChecked = false;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_box: var(--baroni-choice-switch-size-md);
        --_track: var(--baroni-choice-switch-track-width-md);
        --_font-size: var(--baroni-choice-label-font-size-md);
        --_line-height: var(--baroni-choice-label-line-height-md);
        --_border: var(--baroni-choice-color-border);
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      :host([size='sm']) {
        --_box: var(--baroni-choice-switch-size-sm);
        --_track: var(--baroni-choice-switch-track-width-sm);
        --_font-size: var(--baroni-choice-label-font-size-sm);
        --_line-height: var(--baroni-choice-label-line-height-sm);
      }
      :host([size='lg']) {
        --_box: var(--baroni-choice-switch-size-lg);
        --_track: var(--baroni-choice-switch-track-width-lg);
        --_font-size: var(--baroni-choice-label-font-size-lg);
        --_line-height: var(--baroni-choice-label-line-height-lg);
      }
      :host([error-text]:not([error-text=''])) { --_border: var(--baroni-choice-color-border-invalid); }

      .row {
        display: flex;
        align-items: flex-start;
        gap: var(--baroni-choice-gap);
        min-block-size: var(--baroni-choice-min-height);
      }
      /* The track is centered on the first line of the label. */
      .box {
        position: relative;
        display: grid;
        flex: none;
        block-size: max(var(--_line-height), var(--baroni-choice-min-height));
        align-items: center;
      }
      [part='control'] {
        appearance: none;
        display: block;
        inline-size: var(--_track);
        block-size: var(--_box);
        margin: 0;
        border: 0;
        border-radius: var(--baroni-radius-full);
        background: var(--baroni-choice-color-switch-track);
        cursor: pointer;
        transition-property: background-color;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      [part='control']:checked {
        box-shadow: inset 0 0 0 var(--baroni-choice-border-width) var(--baroni-choice-color-border-checked);
        background: var(--baroni-choice-color-background-checked);
      }
      [part='control']:checked:hover { background: var(--baroni-choice-color-background-checked-hover); }
      :host([error-text]:not([error-text=''])) [part='control'] {
        box-shadow: inset 0 0 0 var(--baroni-choice-border-width) var(--_border);
      }
      [part='control']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='control']:disabled {
        cursor: not-allowed;
        box-shadow: inset 0 0 0 var(--baroni-choice-border-width) var(--baroni-choice-color-border-disabled);
        background: var(--baroni-choice-color-background-disabled);
      }

      [part='thumb'] {
        position: absolute;
        inset-inline-start: var(--baroni-choice-switch-thumb-inset);
        inline-size: calc(var(--_box) - 2 * var(--baroni-choice-switch-thumb-inset));
        block-size: calc(var(--_box) - 2 * var(--baroni-choice-switch-thumb-inset));
        border-radius: var(--baroni-radius-full);
        background: var(--baroni-choice-color-switch-thumb);
        pointer-events: none;
        transition-property: inset-inline-start, background-color;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      :host([checked]) [part='thumb'] {
        inset-inline-start: calc(var(--_track) - var(--_box) + var(--baroni-choice-switch-thumb-inset));
        background: var(--baroni-choice-color-switch-thumb-checked);
      }
      :host([disabled]) [part='thumb'] { background: var(--baroni-choice-color-mark-disabled); }

      [part='label'] {
        color: var(--baroni-choice-color-label);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        padding-block: calc((max(var(--_line-height), var(--baroni-choice-min-height)) - var(--_line-height)) / 2);
        cursor: pointer;
      }
      :host([disabled]) [part='label'] { color: var(--baroni-choice-color-label-disabled); cursor: not-allowed; }
      .marker { color: var(--baroni-input-color-error); }

      [part='help'], [part='error'] {
        margin: 0;
        padding-inline-start: calc(var(--_track) + var(--baroni-choice-gap));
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
    this.checked = false;
    this.value = 'on';
    this.name = '';
    this.size = 'md';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultChecked = this.hasAttribute('checked');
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
    this.checked = this.#defaultChecked;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    this.checked = state !== null;
  }

  get #input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  #onChange = (e: Event): void => {
    const input = e.target as HTMLInputElement;
    this.checked = input.checked;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-switch> needs a label.', this);
    }
  }

  protected override updated(): void {
    const input = this.#input;
    if (!input) return;
    input.checked = this.checked;
    this.#internals.setFormValue(this.checked && !this.disabled ? this.value : null, this.checked ? 'checked' : null);
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (this.required && !this.checked) this.#internals.setValidity({ valueMissing: true }, input.validationMessage || 'Turn this on to continue.', input);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    return html`
      <div class="row">
        <span class="box">
          <input
            part="control"
            type="checkbox"
            role="switch"
            id=${id}
            .checked=${this.checked}
            ?required=${this.required}
            ?disabled=${this.disabled || this.formDisabled}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-describedby=${describedBy || nothing}
            @change=${this.#onChange}
          />
          <span part="thumb" aria-hidden="true"></span>
        </span>
        <label part="label" for=${id}
          >${this.label}${this.required
            ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
            : nothing}</label
        >
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-switch', BaroniSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-switch': BaroniSwitch;
  }
}
