import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { formatNumericDate, parseISODate, parseTypedDate, toISODate } from '../../shared/date.js';
import { BaroniDatePicker } from '../baroni-date-picker/date-picker.js';
import '../../atoms/baroni-icon/icon.js';
import '../baroni-calendar/calendar.js';
import type { BaroniCalendar } from '../baroni-calendar/calendar.js';

export type DateRangePickerSize = 'sm' | 'md' | 'lg';
type End = 'start' | 'end';

let nextId = 0;

/**
 * `<baroni-date-range-picker>` is a field for a range of dates: a start and an end, typed or picked in a calendar that
 * opens from the button at the end of the field (first click picks the start, second the end).
 *
 * @summary Start and end date field with a range calendar popup, typed input in the page language, min/max. Form-associated.
 *
 * @attr label - Visible label of the group. Required.
 * @attr start - Start date, ISO (2026-12-22). Empty means none.
 * @attr end - End date, ISO. Empty means none.
 * @attr min - Earliest date (ISO).
 * @attr max - Latest date (ISO).
 * @attr name - Name used when the form is submitted; the start and the end are sent as two entries with this name.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr help-text - Hint shown under the field and linked with aria-describedby. A good place for the date format.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - Both dates are needed. Adds a marker to the label.
 * @attr disabled - Not editable, not focusable, not submitted.
 * @attr months - Months shown side by side in the calendar, 1 to 3. Default 2. They wrap below each other on narrow screens.
 * @attr first-day - First day of the week in the calendar, 0 (Sunday) to 6. Default: from the page language.
 * @attr start-label - Name of the start input. Default "Start date" (translate it).
 * @attr end-label - Name of the end input. Default "End date" (translate it).
 * @attr button-label - Name of the calendar button. Default "Choose dates" (translate it).
 * @attr dialog-label - Name of the calendar popup. Default "Choose dates" (translate it).
 * @attr prev-label - Name of the previous month button. Default "Previous month" (translate it).
 * @attr next-label - Name of the next month button. Default "Next month" (translate it).
 * @attr invalid-label - Message when a typed text is not a date. Default "Enter a valid date." (translate it).
 * @attr range-label - Message when a date is outside min/max. Default "Enter dates in the allowed range." (translate it).
 * @attr order-label - Message when the end is before the start. Default "The end date must be on or after the start date." (translate it).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @csspart label - The group label.
 * @csspart field - The box around both inputs and the button.
 * @csspart control - Each native `<input>`.
 * @csspart separator - The dash between the inputs.
 * @csspart toggle - The calendar button.
 * @csspart popup - The calendar popup (`popover`, `role="dialog"`).
 * @csspart calendar - The `<baroni-calendar selection="range">` inside the popup.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires change - The start or the end changed: picked in the calendar, or typed and confirmed.
 */
export class BaroniDateRangePicker extends BaroniElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    start: {},
    end: {},
    min: {},
    max: {},
    name: { reflect: true },
    size: { reflect: true },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    firstDay: { type: Number, attribute: 'first-day' },
    months: { type: Number },
    startLabel: { attribute: 'start-label' },
    endLabel: { attribute: 'end-label' },
    buttonLabel: { attribute: 'button-label' },
    dialogLabel: { attribute: 'dialog-label' },
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    invalidLabel: { attribute: 'invalid-label' },
    rangeLabel: { attribute: 'range-label' },
    orderLabel: { attribute: 'order-label' },
    requiredLabel: { attribute: 'required-label' },
    formDisabled: { state: true },
    open: { state: true },
    _text: { state: true },
    _bad: { state: true },
  };

  declare label: string;
  declare start: string;
  declare end: string;
  declare min: string;
  declare max: string;
  declare name: string;
  declare size: DateRangePickerSize;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare firstDay: number;
  declare months: number;
  declare startLabel: string;
  declare endLabel: string;
  declare buttonLabel: string;
  declare dialogLabel: string;
  declare prevLabel: string;
  declare nextLabel: string;
  declare invalidLabel: string;
  declare rangeLabel: string;
  declare orderLabel: string;
  declare requiredLabel: string;
  declare formDisabled: boolean;
  declare open: boolean;
  declare _text: { start: string; end: string };
  /** Which typed texts could not be read as dates. */
  declare _bad: { start: boolean; end: boolean };

  readonly #internals: ElementInternals;
  readonly #id = `baroni-date-range-picker-${nextId++}`;
  #defaults: [string, string] = ['', ''];
  #editing: Record<End, boolean> = { start: false, end: false };

  static override styles = [
    ...BaroniDatePicker.styles,
    css`
      /* Each input is about as wide as a numeric date, so the dash sits between the two dates. */
      [part='control'] {
        flex: 0 1 11ch;
        min-inline-size: 0;
      }
      [part='toggle'] {
        margin-inline-start: auto;
      }
      [part='popup'] {
        max-inline-size: calc(100vw - 2 * var(--baroni-menu-viewport-margin));
      }
      [part='separator'] {
        flex: none;
        color: var(--baroni-input-color-placeholder);
      }
      .anchor {
        anchor-name: --baroni-date-range-picker-field;
      }
      [part='popup'] {
        position-anchor: --baroni-date-range-picker-field;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.start = '';
    this.end = '';
    this.min = '';
    this.max = '';
    this.name = '';
    this.size = 'md';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.firstDay = NaN;
    this.months = 2;
    this.startLabel = 'Start date';
    this.endLabel = 'End date';
    this.buttonLabel = 'Choose dates';
    this.dialogLabel = 'Choose dates';
    this.prevLabel = 'Previous month';
    this.nextLabel = 'Next month';
    this.invalidLabel = 'Enter a valid date.';
    this.rangeLabel = 'Enter dates in the allowed range.';
    this.orderLabel = 'The end date must be on or after the start date.';
    this.requiredLabel = 'required';
    this.formDisabled = false;
    this.open = false;
    this._text = { start: '', end: '' };
    this._bad = { start: false, end: false };
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaults = [this.getAttribute('start') ?? '', this.getAttribute('end') ?? ''];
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
    this._bad = { start: false, end: false };
    [this.start, this.end] = this.#defaults;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /** Opens the calendar on the start date (or today) and focuses that day. */
  show(): void {
    if (this.#locked) return;
    this.open = true;
  }
  /** Closes the calendar. */
  hide(): void {
    this.open = false;
  }

  get #locked(): boolean {
    return this.disabled || this.formDisabled;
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
  #inputFor(which: End): HTMLInputElement | null {
    return this.renderRoot?.querySelector(`input[data-end="${which}"]`) ?? null;
  }

  #display(iso: string): string {
    const d = parseISODate(iso);
    return d ? formatNumericDate(d, this.#lang()) : '';
  }

  #set(which: End, iso: string, notify = true): void {
    const changed = iso !== this[which];
    this[which] = iso;
    this._bad = { ...this._bad, [which]: false };
    this._text = { ...this._text, [which]: this.#display(iso) };
    const input = this.#inputFor(which);
    if (input) input.value = this._text[which];
    if (changed && notify) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onInput = (which: End) => (e: Event) => {
    this.#editing[which] = true;
    this._text = { ...this._text, [which]: (e.target as HTMLInputElement).value };
  };

  /** Enter or leaving an input: read the typed text. Unreadable text stays, marked invalid, so it can be fixed. */
  #finish = (which: End) => () => {
    if (!this.#editing[which]) return;
    this.#editing[which] = false;
    const raw = this._text[which].trim();
    if (!raw) return this.#set(which, '');
    const d = parseTypedDate(raw, this.#lang());
    if (!d) {
      this._bad = { ...this._bad, [which]: true };
      return;
    }
    this.#set(which, toISODate(d));
  };

  #onInputKeyDown = (which: End) => (e: KeyboardEvent) => {
    if (e.key === 'Enter') this.#finish(which)();
    else if (e.key === 'ArrowDown' && e.altKey) {
      e.preventDefault();
      this.#finish(which)();
      this.show();
    }
  };

  #onPick = (e: Event): void => {
    e.stopPropagation();
    const cal = e.target as BaroniCalendar;
    if (!cal.rangeEnd) return; // waiting for the end
    const startChanged = cal.rangeStart !== this.start;
    const endChanged = cal.rangeEnd !== this.end;
    this.#set('start', cal.rangeStart, false);
    this.#set('end', cal.rangeEnd, false);
    if (startChanged || endChanged) this.dispatchEvent(new Event('change', { bubbles: true }));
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
      const cal = this.#calendar;
      if (!cal?.shadowRoot) return;
      const stops = [...cal.shadowRoot.querySelectorAll<HTMLElement>('[part="prev"]:not(:disabled), [part="next"]:not(:disabled), [part="day"][tabindex="0"]')];
      const current = cal.shadowRoot.activeElement as HTMLElement | null;
      const i = current ? stops.indexOf(current) : -1;
      e.preventDefault();
      stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
    }
  };

  #onToggle = (e: Event): void => {
    if ((e as ToggleEvent).newState === 'closed' && this.open) this.open = false;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-date-range-picker> needs a label.', this);
    }
    for (const which of ['start', 'end'] as const) {
      if (changed.has(which) && !this.#editing[which]) this._text = { ...this._text, [which]: this.#display(this[which]) };
    }
  }

  /** The error shown under the field: error-text, or a built-in message. */
  #message(): string {
    if (this.errorText) return this.errorText;
    if (this._bad.start || this._bad.end) return this.invalidLabel;
    const a = parseISODate(this.start);
    const b = parseISODate(this.end);
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    const out = (d: Date | null) => !!d && ((!!min && d < min) || (!!max && d > max));
    if (out(a) || out(b)) return this.rangeLabel;
    if (a && b && b < a) return this.orderLabel;
    return '';
  }

  protected override updated(changed: PropertyValues<this>): void {
    const first = this.#inputFor('start');
    if (!first) return;
    this.toggleAttribute('data-invalid', !!this.#message());
    for (const which of ['start', 'end'] as const) {
      const input = this.#inputFor(which);
      if (input && !this.#editing[which] && input.value !== this._text[which]) input.value = this._text[which];
    }
    if (changed.has('open')) {
      const popup = this.#popup;
      const isOpen = popup?.matches(':popover-open');
      if (this.open && popup && !isOpen) {
        popup.showPopover();
        const cal = this.#calendar;
        if (cal) {
          // Drop a half-picked range from an earlier opening.
          cal.rangeStart = this.start;
          cal.rangeEnd = this.end;
          cal.showMonth(this.start || toISODate(new Date()));
          cal.focusActiveDay();
        }
      } else if (!this.open && popup && isOpen) popup.hidePopover();
    }
    const a = parseISODate(this.start);
    const b = parseISODate(this.end);
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    if (this.#locked || !this.name || (!a && !b)) this.#internals.setFormValue(null);
    else {
      const fd = new FormData();
      fd.append(this.name, a ? this.start : '');
      fd.append(this.name, b ? this.end : '');
      this.#internals.setFormValue(fd);
    }
    const anchor = this._bad.end && !this._bad.start ? (this.#inputFor('end') ?? first) : first;
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, first);
    else if (this._bad.start || this._bad.end) this.#internals.setValidity({ badInput: true }, this.invalidLabel, anchor);
    else if ((a && min && a < min) || (b && min && b < min)) this.#internals.setValidity({ rangeUnderflow: true }, this.rangeLabel, first);
    else if ((a && max && a > max) || (b && max && b > max)) this.#internals.setValidity({ rangeOverflow: true }, this.rangeLabel, first);
    else if (a && b && b < a) this.#internals.setValidity({ customError: true }, this.orderLabel, this.#inputFor('end') ?? first);
    else if (this.required && (!a || !b) && !this.#locked) this.#internals.setValidity({ valueMissing: true }, 'Enter a start and an end date.', a ? (this.#inputFor('end') ?? first) : first);
    else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const message = this.#message();
    const invalid = !!message;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    const locked = this.#locked;
    const shown = [this.#display(this.start), this.#display(this.end)].filter(Boolean).join(' – ');
    const input = (which: End, name: string) => html`<input
      part="control"
      data-end=${which}
      type="text"
      autocomplete="off"
      aria-label=${name}
      .value=${this._text[which]}
      ?required=${this.required}
      ?disabled=${locked}
      aria-invalid=${invalid ? 'true' : nothing}
      aria-describedby=${describedBy || nothing}
      @input=${this.#onInput(which)}
      @change=${(e: Event) => {
        e.stopPropagation();
        this.#finish(which)();
      }}
      @blur=${this.#finish(which)}
      @keydown=${this.#onInputKeyDown(which)}
    />`;
    return html`
      <div role="group" aria-labelledby="${id}-label" style="display: contents">
        <span part="label" id="${id}-label"
          >${this.label}${this.required
            ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
            : nothing}</span
        >
        <div class="anchor">
          <div part="field">
            ${input('start', this.startLabel)}
            <span part="separator" aria-hidden="true">–</span>
            ${input('end', this.endLabel)}
            <button
              part="toggle"
              type="button"
              aria-label=${shown ? `${this.buttonLabel}, ${shown}` : this.buttonLabel}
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
          selection="range"
          months=${this.months}
          .rangeStart=${this.start}
          .rangeEnd=${this.end}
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

defineElement('baroni-date-range-picker', BaroniDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-date-range-picker': BaroniDateRangePicker;
  }
}
