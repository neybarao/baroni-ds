import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js'; // error icon
import { BaroniRadio } from '../../atoms/baroni-radio/radio.js';

export type RadioGroupSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/**
 * `<baroni-radio-group>` lets people pick exactly one option. It holds `<baroni-radio>` children,
 * owns the form value and moves the selection with the arrow keys.
 *
 * @summary Group of radio options with a label, help and error text. Form-associated.
 *
 * @attr label - Visible group label. Required.
 * @attr value - Value of the selected option.
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`, applied to every option.
 * @attr orientation - `vertical` (default) or `horizontal`.
 * @attr help-text - Hint shown under the options and linked with aria-describedby.
 * @attr error-text - Error message. When set, the group is invalid and the message is shown with an icon.
 * @attr required - An option must be selected to submit the form. Adds a marker to the label.
 * @attr disabled - No option can be selected; not submitted.
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @slot - The `<baroni-radio>` options.
 * @csspart label - The group label.
 * @csspart options - The box that lays out the options.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires change - When the user selects an option (bubbles from the option).
 */
export class BaroniRadioGroup extends BaroniElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    value: { reflect: true },
    name: { reflect: true },
    size: { reflect: true },
    orientation: { reflect: true },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
  };

  declare label: string;
  declare value: string;
  declare name: string;
  declare size: RadioGroupSize;
  declare orientation: 'vertical' | 'horizontal';
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare requiredLabel: string;
  declare formDisabled: boolean;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-radio-group-${nextId++}`;
  #defaultValue = '';

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      .group { display: contents; }
      [part='label'] {
        color: var(--baroni-input-color-label);
        font-size: var(--baroni-input-label-font-size);
        line-height: var(--baroni-input-label-line-height);
        font-weight: var(--baroni-input-label-font-weight);
      }
      .marker { color: var(--baroni-input-color-error); }
      [part='options'] {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-choice-options-gap);
      }
      :host([orientation='horizontal']) [part='options'] {
        flex-direction: row;
        flex-wrap: wrap;
        column-gap: var(--baroni-space-lg);
      }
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
    this.orientation = 'vertical';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.#internals = this.attachInternals();
    this.addEventListener('change', this.#onChange);
    this.addEventListener('keydown', this.#onKeydown);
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

  get #radios(): BaroniRadio[] {
    return [...this.querySelectorAll('baroni-radio')] as BaroniRadio[];
  }
  get #enabled(): BaroniRadio[] {
    return this.#radios.filter((r) => !r.disabled);
  }

  #onChange = (e: Event): void => {
    if (e.target instanceof BaroniRadio && e.target.parentElement === this) this.value = e.target.value;
  };

  #onKeydown = (e: KeyboardEvent): void => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 };
    if (!(e.key in keys) || this.disabled || this.formDisabled) return;
    let step = keys[e.key];
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && getComputedStyle(this).direction === 'rtl') step = -step;
    const radios = this.#enabled;
    const current = radios.findIndex((r) => r === (e.target as Element).closest?.('baroni-radio') || r.contains(e.target as Node));
    if (!radios.length) return;
    e.preventDefault();
    const next = radios[(Math.max(current, 0) + step + radios.length) % radios.length];
    this.value = next.value;
    next.focus();
    next.dispatchEvent(new Event('change', { bubbles: true }));
  };

  #syncRadios = (): void => {
    const radios = this.#radios;
    const enabled = this.#enabled;
    const selected = radios.find((r) => r.value === this.value && !r.disabled);
    const tabStop = selected ?? enabled[0];
    radios.forEach((r, i) => {
      r.checked = r.value === this.value && this.value !== '';
      r.focusable = r === tabStop;
      r.groupDisabled = this.disabled || this.formDisabled;
      r.position = i + 1;
      r.setSize = radios.length;
      r.invalid = !!this.errorText;
      if (this.size !== 'md') r.setAttribute('size', this.size);
      else r.removeAttribute('size');
    });
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-radio-group> needs a label.', this);
    }
  }

  protected override updated(): void {
    this.#syncRadios();
    // Anchor on the group label in our own shadow root (tabindex -1, forwards focus to the tab stop).
    // Firefox treats an anchor inside another component's shadow root, or a delegatesFocus host,
    // as "not focusable" and then blocks every click on the page until reload.
    const anchor = this.renderRoot.querySelector<HTMLElement>('[part="label"]') ?? undefined;
    this.#internals.setFormValue(this.value && !this.disabled ? this.value : null);
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, anchor);
    else if (this.required && !this.value) this.#internals.setValidity({ valueMissing: true }, 'Select one of these options.', anchor);
    else this.#internals.setValidity({});
  }

  #onAnchorFocus = (): void => {
    (this.#radios.find((r) => r.focusable) ?? this.#enabled[0])?.focus();
  };

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    return html`
      <div
        role="radiogroup"
        aria-labelledby="${id}-label"
        aria-describedby=${describedBy || nothing}
        aria-required=${this.required ? 'true' : nothing}
        aria-invalid=${invalid ? 'true' : nothing}
        aria-disabled=${this.disabled ? 'true' : nothing}
        class="group"
      >
        <span part="label" id="${id}-label" tabindex="-1" @focus=${this.#onAnchorFocus}
          >${this.label}${this.required
            ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
            : nothing}</span
        >
        <div part="options"><slot @slotchange=${this.#syncRadios}></slot></div>
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-radio-group', BaroniRadioGroup);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-radio-group': BaroniRadioGroup;
  }
}
