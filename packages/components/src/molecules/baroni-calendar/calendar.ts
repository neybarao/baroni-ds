import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { addDays, addMonths, clampDate, day, daysInMonth, firstDayOfWeek, parseISODate, sameDay, toISODate } from '../../shared/date.js';
import '../../atoms/baroni-icon/icon.js';

let nextId = 0;

/**
 * `<baroni-calendar>` shows one month as a grid of days to pick a date from. It is used inside
 * `<baroni-date-picker>` and can also stand alone, for example next to a list of events.
 * Follows the WAI-ARIA date grid: one day in the tab order, arrow keys move by day and week.
 *
 * @summary Month grid to pick a date, with keyboard navigation, min/max and today. Week and names follow the page language.
 *
 * @attr value - Selected date, ISO format (2026-12-22). Empty means none.
 * @attr min - Earliest date that can be picked (ISO). Earlier days are shown dimmed.
 * @attr max - Latest date that can be picked (ISO).
 * @attr first-day - First day of the week, 0 (Sunday) to 6 (Saturday). Default: from the page language when the browser knows it, otherwise Sunday.
 * @attr label - Accessible name of the calendar. Default: the month and year shown.
 * @attr prev-label - Name of the previous month button. Default "Previous month" (translate it).
 * @attr next-label - Name of the next month button. Default "Next month" (translate it).
 * @attr selection - `single` (default) picks one date into `value`; `range` picks a start and an end into `range-start` and `range-end`.
 * @attr range-start - Start of the selected range, ISO (with selection="range").
 * @attr months - Months shown side by side, 1 (default) to 3. They wrap below each other when there is no room. The arrow keys move across them; the month buttons move all of them by one month.
 * @attr range-end - End of the selected range, ISO (with selection="range"). Empty while the end is being picked.
 *
 * @csspart month - One month (header and grid); repeated with months > 1.
 * @csspart header - Row with the month buttons and the title.
 * @csspart title - Month and year shown (announced when it changes).
 * @csspart prev - Previous month button.
 * @csspart next - Next month button.
 * @csspart grid - The day grid (`<table role="grid">`).
 * @csspart day - One day cell.
 *
 * @fires change - A date was picked (click, Enter or Space). Read `value`, or `rangeStart` and `rangeEnd` in range mode.
 */
export class BaroniCalendar extends BaroniElement {
  static override properties = {
    value: {},
    min: {},
    max: {},
    firstDay: { type: Number, attribute: 'first-day' },
    label: {},
    prevLabel: { attribute: 'prev-label' },
    nextLabel: { attribute: 'next-label' },
    selection: { reflect: true },
    rangeStart: { attribute: 'range-start' },
    rangeEnd: { attribute: 'range-end' },
    months: { type: Number },
    active: { state: true },
    _first: { state: true },
    _hover: { state: true },
  };

  declare value: string;
  declare min: string;
  declare max: string;
  declare firstDay: number;
  declare label: string;
  declare prevLabel: string;
  declare nextLabel: string;
  declare selection: 'single' | 'range';
  declare rangeStart: string;
  declare rangeEnd: string;
  /** Day under the pointer while the end of a range is being picked (preview). */
  declare _hover: Date | null;
  declare months: number;
  /** The day that has the tab stop; its month is always one of the months shown. */
  declare active: Date;
  /** First day of the first month shown. */
  declare _first: Date;

  readonly #id = `baroni-calendar-${nextId++}`;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: inline-block;
        padding: var(--baroni-calendar-padding);
        font-family: var(--baroni-font-family-sans);
      }
      .months {
        display: flex;
        flex-wrap: wrap;
        gap: var(--baroni-calendar-months-gap);
      }
      .nav-space {
        inline-size: var(--baroni-calendar-nav-size);
        flex: none;
      }
      [part='header'] {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--baroni-calendar-gap);
        margin-block-end: var(--baroni-calendar-gap);
      }
      [part='title'] {
        color: var(--baroni-calendar-text-title);
        font-size: var(--baroni-calendar-title-font-size);
        line-height: var(--baroni-calendar-title-line-height);
        font-weight: var(--baroni-calendar-title-font-weight);
        text-transform: capitalize;
      }
      [part='prev'],
      [part='next'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--baroni-calendar-nav-size);
        block-size: var(--baroni-calendar-nav-size);
        padding: 0;
        border: 0;
        border-radius: var(--baroni-calendar-radius);
        background: none;
        color: var(--baroni-calendar-nav-icon-default);
        font-size: var(--baroni-calendar-icon-size);
        cursor: pointer;
      }
      :host(:dir(rtl)) [part='prev'] baroni-icon,
      :host(:dir(rtl)) [part='next'] baroni-icon {
        transform: scaleX(-1);
      }
      [part='prev']:hover:not(:disabled),
      [part='next']:hover:not(:disabled) {
        background: var(--baroni-calendar-day-background-hover);
      }
      [part='prev']:disabled,
      [part='next']:disabled {
        color: var(--baroni-calendar-nav-icon-disabled);
        cursor: not-allowed;
      }
      [part='grid'] {
        border-collapse: collapse;
        border-spacing: 0;
      }
      th {
        block-size: var(--baroni-calendar-cell-size);
        padding: 0;
        color: var(--baroni-calendar-text-weekday);
        font-size: var(--baroni-calendar-weekday-font-size);
        line-height: var(--baroni-calendar-weekday-line-height);
        font-weight: var(--baroni-calendar-title-font-weight);
        text-align: center;
      }
      td {
        padding: 0;
        text-align: center;
      }
      [part='day'] {
        box-sizing: border-box;
        inline-size: var(--baroni-calendar-cell-size);
        block-size: var(--baroni-calendar-cell-size);
        border-radius: var(--baroni-calendar-radius);
        color: var(--baroni-calendar-day-text-default);
        font-size: var(--baroni-calendar-day-font-size);
        line-height: var(--baroni-calendar-cell-size);
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        outline: none;
      }
      [part='day']:hover {
        background: var(--baroni-calendar-day-background-hover);
      }
      [part='day']:active {
        background: var(--baroni-calendar-day-background-active);
      }
      [part='day'][aria-current='date'] {
        box-shadow: inset 0 0 0 var(--baroni-calendar-today-border-width) var(--baroni-calendar-day-border-today);
      }
      [part='day'][aria-selected='true'] {
        background: var(--baroni-calendar-day-background-selected);
        color: var(--baroni-calendar-day-text-selected);
        font-weight: var(--baroni-calendar-title-font-weight);
      }
      [part='day'][aria-selected='true']:hover {
        background: var(--baroni-calendar-day-background-selected-hover);
      }
      [part='day'][data-in-range] {
        background: var(--baroni-calendar-day-background-range);
        color: var(--baroni-calendar-day-text-range);
        font-weight: inherit;
      }
      [part='day'][data-in-range]:hover {
        background: var(--baroni-calendar-day-background-active);
      }
      [part='day'][aria-disabled='true'] {
        background: none;
        color: var(--baroni-calendar-day-text-disabled);
        text-decoration: line-through;
        cursor: not-allowed;
      }
      [part='day']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='prev']:focus-visible,
      [part='next']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      @media (forced-colors: active) {
        [part='day'][aria-selected='true'] {
          outline: var(--baroni-focus-ring-width) solid Highlight;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.min = '';
    this.max = '';
    this.firstDay = NaN;
    this.label = '';
    this.prevLabel = 'Previous month';
    this.nextLabel = 'Next month';
    this.selection = 'single';
    this.rangeStart = '';
    this.rangeEnd = '';
    this._hover = null;
    this.months = 1;
    this.active = this.#today();
    this._first = day(this.active.getFullYear(), this.active.getMonth(), 1);
  }

  get #count(): number {
    return Math.min(3, Math.max(1, Math.floor(this.months) || 1));
  }

  #today(): Date {
    const n = new Date();
    return day(n.getFullYear(), n.getMonth(), n.getDate());
  }

  #lang(): string | undefined {
    return (this.closest('[lang]') as HTMLElement | null)?.lang || undefined;
  }

  get #minDate(): Date | null {
    return parseISODate(this.min);
  }
  get #maxDate(): Date | null {
    return parseISODate(this.max);
  }

  #outOfRange(d: Date): boolean {
    const min = this.#minDate;
    const max = this.#maxDate;
    return (!!min && d < min) || (!!max && d > max);
  }

  /** Moves the tab stop to the selected day (or today) and focuses it. */
  focusActiveDay(): void {
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('[part="day"][tabindex="0"]')?.focus());
  }

  /** Moves the tab stop to `date` (ISO, kept inside min/max) and shows its month, without selecting it. */
  showMonth(date: string): void {
    const d = parseISODate(date);
    if (!d) return;
    this.active = clampDate(d, this.#minDate, this.#maxDate);
    this._first = day(this.active.getFullYear(), this.active.getMonth(), 1);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('min') || changed.has('max')) {
      const selected = parseISODate(this.value);
      if (changed.has('value') && selected) this.active = selected;
    }
    if (changed.has('rangeStart') && this.selection === 'range') {
      const start = parseISODate(this.rangeStart);
      if (start && !changed.has('active')) this.active = start;
    }
    if (changed.has('value') || changed.has('min') || changed.has('max') || changed.has('rangeStart')) {
      this.active = clampDate(this.active, this.#minDate, this.#maxDate);
    }
    // Keep the active day in one of the months shown, sliding them as little as possible.
    const a = day(this.active.getFullYear(), this.active.getMonth(), 1);
    const n = this.#count;
    if (a < this._first) this._first = a;
    else if (a >= addMonths(this._first, n)) this._first = addMonths(a, -(n - 1));
  }

  #move(to: Date, focus = true): void {
    this.active = clampDate(to, this.#minDate, this.#maxDate);
    if (this.selection === 'range' && this.rangeStart && !this.rangeEnd) this._hover = this.active;
    if (focus) this.focusActiveDay();
  }

  /** Month buttons: every month shown moves by `n`, and the active day with them. */
  #shift(n: number): void {
    this._first = addMonths(this._first, n);
    this.#move(addMonths(this.active, n), false);
  }

  #pick(d: Date): void {
    if (this.#outOfRange(d)) return;
    if (this.selection === 'range') {
      // First pick (or a pick after a full range) starts a new range; the second ends it, in either order.
      const start = parseISODate(this.rangeStart);
      if (!start || this.rangeEnd) {
        this.rangeStart = toISODate(d);
        this.rangeEnd = '';
      } else if (d < start) {
        this.rangeEnd = this.rangeStart;
        this.rangeStart = toISODate(d);
      } else this.rangeEnd = toISODate(d);
      this._hover = null;
      this.active = d;
      this.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    this.value = toISODate(d);
    this.active = d;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onKeyDown = (e: KeyboardEvent): void => {
    const a = this.active;
    const rtl = this.matches(':dir(rtl)');
    const first = this.#weekStart();
    const col = (a.getDay() - first + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(a, rtl ? 1 : -1),
      ArrowRight: () => addDays(a, rtl ? -1 : 1),
      ArrowUp: () => addDays(a, -7),
      ArrowDown: () => addDays(a, 7),
      Home: () => addDays(a, -col),
      End: () => addDays(a, 6 - col),
      PageUp: () => addMonths(a, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(a, e.shiftKey ? 12 : 1),
    };
    if (moves[e.key]) {
      e.preventDefault();
      this.#move(moves[e.key]());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.#pick(a);
    }
  };

  #weekStart(): number {
    return Number.isInteger(this.firstDay) && this.firstDay >= 0 && this.firstDay <= 6 ? this.firstDay : firstDayOfWeek(this.#lang());
  }

  protected override render() {
    const lang = this.#lang();
    const a = this.active;
    const first = this.#weekStart();
    const range = this.selection === 'range';
    const selected = range ? null : parseISODate(this.value);
    const rs = range ? parseISODate(this.rangeStart) : null;
    // While the end is being picked, the range previews up to the day under the pointer or the focused day.
    const re = range ? (parseISODate(this.rangeEnd) ?? (rs ? this._hover ?? null : null)) : null;
    const [lo, hi] = rs && re ? (re < rs ? [re, rs] : [rs, re]) : [rs, rs];
    const isEnd = (d: Date) => !!rs && (sameDay(d, rs) || (!!this.rangeEnd && sameDay(d, parseISODate(this.rangeEnd))));
    const inRange = (d: Date) => !!lo && !!hi && d > lo && d < hi;
    const today = this.#today();
    const min = this.#minDate;
    const max = this.#maxDate;
    const n = this.#count;
    const titleFmt = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' });
    const fullFmt = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const weekdayShort = new Intl.DateTimeFormat(lang, { weekday: 'narrow' });
    const weekdayLong = new Intl.DateTimeFormat(lang, { weekday: 'long' });
    // A known Sunday (2026-11-22) plus offsets gives the weekday names in order.
    const weekdays = Array.from({ length: 7 }, (_, i) => day(2026, 10, 22 + ((first + i) % 7)));
    const f = this._first;
    const prevDisabled = !!min && day(f.getFullYear(), f.getMonth(), 0) < min;
    const last = addMonths(f, n - 1);
    const nextDisabled = !!max && day(last.getFullYear(), last.getMonth() + 1, 1) > max;
    const prev = html`<button part="prev" type="button" aria-label=${this.prevLabel} title=${this.prevLabel} ?disabled=${prevDisabled} @click=${() => this.#shift(-1)}>
      <baroni-icon name="chevron-left" size="inherit"></baroni-icon>
    </button>`;
    const next = html`<button part="next" type="button" aria-label=${this.nextLabel} title=${this.nextLabel} ?disabled=${nextDisabled} @click=${() => this.#shift(1)}>
      <baroni-icon name="chevron-right" size="inherit"></baroni-icon>
    </button>`;
    const month = (k: number) => {
      const start = addMonths(f, k);
      const y = start.getFullYear();
      const m = start.getMonth();
      const titleId = `${this.#id}-title-${k}`;
      const lead = (day(y, m, 1).getDay() - first + 7) % 7;
      const total = daysInMonth(y, m);
      const cells: Array<Date | null> = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => day(y, m, i + 1))];
      while (cells.length % 7) cells.push(null);
      const rows = Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
      return html`<div part="month">
        <div part="header">
          ${k === 0 ? prev : html`<span class="nav-space"></span>`}
          <span part="title" id=${titleId} aria-live="polite">${titleFmt.format(day(y, m, 1))}</span>
          ${k === n - 1 ? next : html`<span class="nav-space"></span>`}
        </div>
        <table part="grid" role="grid" aria-label=${this.label && n === 1 ? this.label : nothing} aria-labelledby=${this.label && n === 1 ? nothing : titleId} @keydown=${this.#onKeyDown}>
          <thead>
            <tr>
              ${weekdays.map((d) => html`<th scope="col" abbr=${weekdayLong.format(d)}><span aria-hidden="true">${weekdayShort.format(d)}</span><span class="sr-only">${weekdayLong.format(d)}</span></th>`)}
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              (row) => html`<tr>
                ${row.map((d) =>
                  d
                    ? html`<td
                        part="day"
                        role="gridcell"
                        tabindex=${sameDay(d, a) ? '0' : '-1'}
                        data-date=${toISODate(d)}
                        aria-label=${fullFmt.format(d)}
                        aria-selected=${sameDay(d, selected) || isEnd(d) || (inRange(d) && !!this.rangeEnd) ? 'true' : 'false'}
                        ?data-in-range=${inRange(d) && !isEnd(d)}
                        aria-current=${sameDay(d, today) ? 'date' : nothing}
                        aria-disabled=${this.#outOfRange(d) ? 'true' : nothing}
                        @click=${() => {
                          this.active = d;
                          this.#pick(d);
                        }}
                        @pointerenter=${() => {
                          if (range && rs && !this.rangeEnd) this._hover = d;
                        }}
                      >
                        ${d.getDate()}
                      </td>`
                    : html`<td role="gridcell" aria-hidden="true"></td>`,
                )}
              </tr>`,
            )}
          </tbody>
        </table>
      </div>`;
    };
    const content = Array.from({ length: n }, (_, k) => month(k));
    return n === 1
      ? content[0]
      : html`<div class="months" role="group" aria-label=${this.label || nothing}>${content}</div>`;
  }
}

defineElement('baroni-calendar', BaroniCalendar);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-calendar': BaroniCalendar;
  }
}
