import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { formatNumericDate, parseISODate, parseTypedDate, toISODate } from '../../shared/date.js';
import '../../atoms/baroni-icon/icon.js';
import '../baroni-calendar/calendar.js';
import type { BaroniCalendar } from '../baroni-calendar/calendar.js';

export type DatePickerSize = 'sm' | 'md' | 'lg';

let nextId = 0;

/**
 * `<baroni-date-picker>` is a date field: people type the date or pick it from a calendar that opens from the
 * button at the end of the field. Follows the WAI-ARIA date picker dialog pattern.
 *
 * @summary Date field with a calendar popup, typed input in the page language, min/max, label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr value - Selected date, ISO format (2026-12-22). Empty means none. The form gets this value.
 * @attr min - Earliest date (ISO). Earlier dates are dimmed in the calendar and invalid when typed.
 * @attr max - Latest date (ISO).
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr placeholder - Example of the expected input, such as "dd/mm/yyyy". Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby. A good place for the date format.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - A date is needed. Adds a marker to the label.
 * @attr disabled - Not editable, not focusable, not submitted.
 * @attr readonly - Not editable, still focusable and submitted; the calendar does not open.
 * @attr first-day - First day of the week in the calendar, 0 (Sunday) to 6. Default: from the page language.
 * @attr button-label - Name of the calendar button. Default "Choose date" (translate it).
 * @attr dialog-label - Name of the calendar popup. Default "Choose date" (translate it).
 * @attr prev-label - Name of the previous month button. Default "Previous month" (translate it).
 * @attr next-label - Name of the next month button. Default "Next month" (translate it).
 * @attr invalid-label - Message when the typed text is not a date. Default "Enter a valid date." (translate it).
 * @attr range-label - Message when the date is outside min/max. Default "Enter a date in the allowed range." (translate it).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input and the button.
 * @csspart control - The native `<input>`.
 * @csspart toggle - The calendar button.
 * @csspart popup - The calendar popup (`popover`, `role="dialog"`).
 * @csspart calendar - The `<baroni-calendar>` inside the popup.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires change - A new date was committed: picked in the calendar, or typed and confirmed (Enter or leaving the field).
 */
export class BaroniDatePicker extends BaroniElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    value: {},
    min: {},
    max: {},
    name: { reflect: true },
    size: { reflect: true },
    placeholder: {},
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    firstDay: { type: Number, attribute: 'first-day' },
    buttonLabel: { attribute: 'button-label' },
    dialogLabel: { attribute: 'dialog-label' },
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    invalidLabel: { attribute: 'invalid-label' },
    rangeLabel: { attribute: 'range-label' },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
    open: { state: true },
    text: { state: true },
    bad: { state: true },
  };

  declare label: string;
  declare value: string;
  declare min: string;
  declare max: string;
  declare name: string;
  declare size: DatePickerSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare firstDay: number;
  declare buttonLabel: string;
  declare dialogLabel: string;
  declare prevLabel: string;
  declare nextLabel: string;
  declare invalidLabel: string;
  declare rangeLabel: string;
  declare requiredLabel: string;
  declare formDisabled: boolean;
  declare open: boolean;
  declare text: string;
  /** The typed text could not be read as a date. */
  declare bad: boolean;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-date-picker-${nextId++}`;
  #defaultValue = '';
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
      :host([data-invalid]) {
        --_border: var(--baroni-input-color-border-invalid);
      }
      [part='toggle'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--_stepper);
        block-size: var(--_stepper);
        margin-inline-end: calc(var(--_padding) / -2);
        padding: 0;
        border: 0;
        border-radius: var(--baroni-date-picker-toggle-radius);
        background: none;
        color: var(--baroni-input-color-icon);
        cursor: pointer;
      }
      :host {
        --_stepper: var(--baroni-date-picker-toggle-size-md);
      }
      :host([size='sm']) {
        --_stepper: var(--baroni-date-picker-toggle-size-sm);
      }
      :host([size='lg']) {
        --_stepper: var(--baroni-date-picker-toggle-size-lg);
      }
      [part='toggle']:hover:not(:disabled) {
        background: var(--baroni-date-picker-toggle-background-hover);
      }
      [part='toggle']:active:not(:disabled) {
        background: var(--baroni-date-picker-toggle-background-active);
      }
      [part='toggle']:disabled {
        color: var(--baroni-input-color-text-disabled);
        cursor: not-allowed;
      }
      [part='toggle']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: 0;
      }
      /* The ring is on the field only while the text input has focus (the button draws its own). */
      [part='field']:focus-within:not(:has([part='control']:focus)) {
        outline: none;
        border-color: var(--_border);
      }
      .anchor {
        anchor-name: --baroni-date-picker-field;
      }
      [part='popup'] {
        position: fixed;
        position-anchor: --baroni-date-picker-field;
        position-area: block-end span-inline-end;
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
        inset: auto;
        margin: 0;
        margin-block: var(--baroni-menu-offset);
        padding: 0;
        border: var(--baroni-menu-border-width) solid var(--baroni-menu-border-default);
        border-radius: var(--baroni-menu-radius);
        background: var(--baroni-menu-background-default);
        box-shadow: var(--baroni-elevation-md);
        opacity: 0;
        transition-property: opacity, display, overlay;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-enter);
        transition-behavior: allow-discrete;
      }
      [part='popup']:popover-open {
        opacity: 1;
      }
      @starting-style {
        [part='popup']:popover-open {
          opacity: 0;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.min = '';
    this.max = '';
    this.name = '';
    this.size = 'md';
    this.placeholder = '';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.firstDay = NaN;
    this.buttonLabel = 'Choose date';
    this.dialogLabel = 'Choose date';
    this.prevLabel = 'Previous month';
    this.nextLabel = 'Next month';
    this.invalidLabel = 'Enter a valid date.';
    this.rangeLabel = 'Enter a date in the allowed range.';
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.open = false;
    this.text = '';
    this.bad = false;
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
    this.bad = false;
    this.value = this.#defaultValue;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  /** The selected date as a Date (local noon), or null. */
  get valueAsDate(): Date | null {
    return parseISODate(this.value);
  }

  /** Opens the calendar on the selected date (or today) and focuses that day. */
  show(): void {
    if (this.#locked) return;
    this.open = true;
  }
  /** Closes the calendar. */
  hide(): void {
    this.open = false;
  }

  get #locked(): boolean {
    return this.disabled || this.formDisabled || this.readonly;
  }
  #lang(): string | undefined {
    return (this.closest('[lang]') as HTMLElement | null)?.lang || undefined;
  }
  get #popup(): HTMLElement | null {
    return this.renderRoot?.querySelector('[part="popup"]') ?? null;
  }
  get #calendar(): BaroniCalendar | null {
    return this.renderRoot?.querySelector('baroni-calendar') ?? null;
  }
  get #toggle(): HTMLButtonElement | null {
    return this.renderRoot?.querySelector('[part="toggle"]') ?? null;
  }

  #display(iso: string): string {
    const d = parseISODate(iso);
    return d ? formatNumericDate(d, this.#lang()) : '';
  }

  #setValue(iso: string): void {
    const changed = iso !== this.value;
    this.value = iso;
    this.bad = false;
    this.text = this.#display(iso);
    const input = this.renderRoot?.querySelector('input');
    if (input) input.value = this.text;
    if (changed) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onInput = (e: Event): void => {
    this.#editing = true;
    this.text = (e.target as HTMLInputElement).value;
  };

  /** Enter or leaving the field: read the typed text. Unreadable text stays, marked invalid, so it can be fixed. */
  #finish = (): void => {
    if (!this.#editing) return;
    this.#editing = false;
    const raw = this.text.trim();
    if (!raw) return this.#setValue('');
    const d = parseTypedDate(raw, this.#lang());
    if (!d) {
      this.bad = true;
      return;
    }
    this.#setValue(toISODate(d));
  };

  #onInputKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') this.#finish();
    else if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault();
      this.#finish();
      this.show();
    }
  };

  #onPick = (e: Event): void => {
    e.stopPropagation();
    const cal = e.target as BaroniCalendar;
    this.#setValue(cal.value);
    this.open = false;
    this.#toggle?.focus();
  };

  #onPopupKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.open = false;
      this.#toggle?.focus();
    } else if (e.key === 'Tab') {
      // Keep Tab inside the popup: it has the month buttons and the grid.
      const popup = this.#popup;
      const cal = this.#calendar;
      if (!popup || !cal?.shadowRoot) return;
      const stops = [...cal.shadowRoot.querySelectorAll<HTMLElement>('[part="prev"]:not(:disabled), [part="next"]:not(:disabled), [part="day"][tabindex="0"]')];
      const current = cal.shadowRoot.activeElement as HTMLElement | null;
      const i = current ? stops.indexOf(current) : -1;
      e.preventDefault();
      const next = stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length];
      next?.focus();
    }
  };

  #onToggle = (e: Event): void => {
    if ((e as ToggleEvent).newState === 'closed' && this.open) this.open = false;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-date-picker> needs a label.', this);
    }
    if (changed.has('value') && !this.#editing) {
      this.text = this.#display(this.value);
      if (changed.get('value') !== undefined) this.bad = false;
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const input = this.renderRoot.querySelector('input');
    if (!input) return;
    this.toggleAttribute('data-invalid', !!this.#message());
    if (!this.#editing && input.value !== this.text) input.value = this.text;
    if (changed.has('open')) {
      const popup = this.#popup;
      const isOpen = popup?.matches(':popover-open');
      if (this.open && popup && !isOpen) {
        popup.showPopover();
        const cal = this.#calendar;
        if (cal) {
          if (!this.value) cal.showMonth(toISODate(new Date()));
          cal.focusActiveDay();
        }
      } else if (!this.open && popup && isOpen) popup.hidePopover();
    }
    const d = parseISODate(this.value);
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    this.#internals.setFormValue(this.disabled || !d ? null : this.value);
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (this.bad) this.#internals.setValidity({ badInput: true }, this.invalidLabel, input);
    else if (d && min && d < min) this.#internals.setValidity({ rangeUnderflow: true }, this.rangeLabel, input);
    else if (d && max && d > max) this.#internals.setValidity({ rangeOverflow: true }, this.rangeLabel, input);
    else if (this.required && !d && !this.disabled) this.#internals.setValidity({ valueMissing: true }, 'Enter a date.', input);
    else this.#internals.setValidity({});
  }

  /** The error shown under the field: error-text, or the built-in message for unreadable or out-of-range dates. */
  #message(): string {
    if (this.errorText) return this.errorText;
    if (this.bad) return this.invalidLabel;
    const d = parseISODate(this.value);
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    if (d && ((min && d < min) || (max && d > max))) return this.rangeLabel;
    return '';
  }

  protected override render() {
    const id = this.#id;
    const message = this.#message();
    const invalid = !!message;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    const locked = this.#locked;
    const selected = this.#display(this.value);
    return html`
      <label part="label" for=${id}
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</label
      >
      <div class="anchor">
        <div part="field">
          <input
            part="control"
            id=${id}
            type="text"
            autocomplete="off"
            .value=${this.text}
            placeholder=${this.placeholder || nothing}
            ?required=${this.required}
            ?disabled=${this.disabled || this.formDisabled}
            ?readonly=${this.readonly}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-describedby=${describedBy || nothing}
            @input=${this.#onInput}
            @change=${(e: Event) => {
              e.stopPropagation();
              this.#finish();
            }}
            @blur=${this.#finish}
            @keydown=${this.#onInputKeyDown}
          />
          <button
            part="toggle"
            type="button"
            aria-label=${selected ? `${this.buttonLabel}, ${selected}` : this.buttonLabel}
            title=${this.buttonLabel}
            aria-haspopup="dialog"
            aria-expanded=${this.open ? 'true' : 'false'}
            aria-controls="${id}-popup"
            ?disabled=${locked}
            @click=${() => (this.open ? this.hide() : this.show())}
          >
            <baroni-icon name="calendar" size="inherit"></baroni-icon>
          </button>
        </div>
      </div>
      <div
        part="popup"
        id="${id}-popup"
        popover="auto"
        role="dialog"
        aria-modal="false"
        aria-label=${this.dialogLabel}
        @toggle=${this.#onToggle}
        @keydown=${this.#onPopupKeyDown}
      >
        <baroni-calendar
          part="calendar"
          value=${this.value}
          min=${this.min}
          max=${this.max}
          first-day=${Number.isInteger(this.firstDay) ? this.firstDay : nothing}
          prev-label=${this.prevLabel}
          next-label=${this.nextLabel}
          @change=${this.#onPick}
        ></baroni-calendar>
      </div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${message}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-date-picker', BaroniDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-date-picker': BaroniDatePicker;
  }
}
