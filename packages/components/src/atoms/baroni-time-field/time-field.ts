import { css, type PropertyValues } from 'lit';
import { defineElement } from '../../shared/baroni-element.js';
import { BaroniTextField } from '../baroni-text-field/text-field.js';

/**
 * `<baroni-time-field>` is a field for a time of day, with its label, help text and error text.
 * It wraps the browser's native time input, so typing, the time picker and the 12- or 24-hour display follow the
 * person's language and device. The value is always 24-hour "HH:MM" (or "HH:MM:SS" with a step under 60 seconds).
 *
 * @summary Time of day input (native time input) with label, help and error text, range and step. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr value - Current value, "HH:MM" or "HH:MM:SS" in 24-hour time. Empty means no value.
 * @attr name - Name used when the form is submitted (the same "HH:MM" text).
 * @attr min - Earliest time, "HH:MM". Earlier values are invalid (rangeUnderflow).
 * @attr max - Latest time, "HH:MM". Later values are invalid (rangeOverflow).
 * @attr step - Step in seconds. Default 60 (minutes); 1 shows seconds, 900 suggests quarter hours.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - A value is needed. Adds a marker to the label.
 * @attr disabled - Not editable, not focusable, not submitted.
 * @attr readonly - Not editable, still focusable and submitted.
 * @attr autocomplete - Passed to the native input.
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 *
 * @slot start - Content inside the field before the time.
 * @slot end - Content inside the field after the time.
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input.
 * @csspart control - The native `<input type="time">`.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While the time changes (native, composed).
 * @fires change - When a new time is committed.
 */
export class BaroniTimeField extends BaroniTextField {
  static override styles = [
    ...BaroniTextField.styles,
    css`
      [part='control'] {
        font-variant-numeric: tabular-nums;
      }
      /* The browser's picker button (Chromium, Safari): icon color, and a focus ring of its own. */
      [part='control']::-webkit-calendar-picker-indicator {
        cursor: pointer;
        opacity: 1;
        border-radius: var(--baroni-input-radius);
        color: var(--baroni-input-color-icon);
      }
      [part='control']::-webkit-datetime-edit-fields-wrapper {
        padding: 0;
      }
      [part='control']:disabled::-webkit-calendar-picker-indicator {
        cursor: not-allowed;
        color: var(--baroni-input-color-text-disabled);
      }
    `,
  ];

  constructor() {
    super();
    this.type = 'time' as never;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Always a time input, whatever the type attribute says.
    if ((this.type as string) !== 'time') this.type = 'time' as never;
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-time-field> needs a label.', this);
    }
  }

  /** The value as minutes since midnight (seconds as a fraction), or null when empty. */
  get valueAsMinutes(): number | null {
    const m = /^(\d{2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?$/.exec(this.value ?? '');
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]) + (m[3] ? Number(m[3]) / 60 : 0);
  }
}

defineElement('baroni-time-field', BaroniTimeField);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-time-field': BaroniTimeField;
  }
}
