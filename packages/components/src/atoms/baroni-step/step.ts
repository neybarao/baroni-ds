import { css, html, nothing, svg } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type StepState = 'upcoming' | 'current' | 'complete' | 'error';

/**
 * `<baroni-step>` is one step of a `<baroni-stepper>`: a numbered indicator, a label and an optional description.
 * The stepper sets its number and state from its own `current` attribute.
 *
 * @summary One step of a stepper: indicator (number, check mark or error mark), label, description and the line to the next step.
 *
 * @attr description - Short extra text under the label.
 * @attr href - Makes the step a link, for example to go back to a completed step.
 * @attr error - Marks the step as having a problem (shown with an exclamation mark and announced).
 * @attr state - Set by baroni-stepper: `upcoming`, `current`, `complete` or `error`.
 *
 * @slot - The label.
 *
 * @csspart step - The link, or the wrapper when there is no link.
 * @csspart indicator - The circle with the number or mark.
 * @csspart label - The label.
 * @csspart description - The description.
 * @csspart connector - The line to the next step (hidden on the last step).
 */
export class BaroniStep extends BaroniElement {
  static override properties = {
    description: {},
    href: {},
    error: { type: Boolean, reflect: true },
    state: { reflect: true },
    _index: { state: true },
    _total: { state: true },
    _stepLabel: { state: true },
    _completedLabel: { state: true },
    _errorLabel: { state: true },
  };

  declare description: string;
  declare href: string;
  declare error: boolean;
  declare state: StepState;
  declare _index: number;
  declare _total: number;
  declare _stepLabel: string;
  declare _completedLabel: string;
  declare _errorLabel: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: flex;
        flex: 1 1 0;
        font-size: var(--baroni-stepper-font-size);
        line-height: var(--baroni-stepper-line-height);
      }
      :host(:last-child) {
        flex: 0 0 auto;
      }
      [part='step'] {
        position: relative; /* keeps the visually hidden text inside, so it can't widen the page */
        display: flex;
        flex: 0 1 auto;
        align-items: flex-start;
        gap: var(--baroni-stepper-gap);
        min-inline-size: 0;
        color: inherit;
        text-decoration: none;
        border-radius: var(--baroni-stepper-radius);
      }
      a[part='step']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      a[part='step']:hover [part='label'] {
        text-decoration: underline;
      }
      [part='indicator'] {
        box-sizing: border-box;
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--baroni-stepper-indicator-size);
        block-size: var(--baroni-stepper-indicator-size);
        border: var(--baroni-stepper-indicator-border-width) solid var(--baroni-stepper-border-indicator-upcoming);
        border-radius: 50%;
        background: var(--baroni-stepper-background-indicator-upcoming);
        color: var(--baroni-stepper-text-indicator-upcoming);
        font-weight: var(--baroni-stepper-font-weight);
        font-variant-numeric: tabular-nums;
      }
      :host([state='current']) [part='indicator'] {
        border-color: var(--baroni-stepper-border-indicator-current);
        background: var(--baroni-stepper-background-indicator-current);
        color: var(--baroni-stepper-text-indicator-current);
      }
      :host([state='complete']) [part='indicator'] {
        border-color: var(--baroni-stepper-border-indicator-complete);
        background: var(--baroni-stepper-background-indicator-complete);
        color: var(--baroni-stepper-text-indicator-complete);
      }
      :host([state='error']) [part='indicator'] {
        border-color: var(--baroni-stepper-border-indicator-error);
        background: var(--baroni-stepper-background-indicator-error);
        color: var(--baroni-stepper-text-indicator-error);
      }
      [part='indicator'] svg {
        inline-size: var(--baroni-stepper-icon-size);
        block-size: var(--baroni-stepper-icon-size);
      }
      .text {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-stepper-text-gap);
        min-inline-size: 0;
        /* Center the first line of the label on the indicator. */
        padding-block-start: calc((var(--baroni-stepper-indicator-size) - var(--baroni-stepper-line-height)) / 2);
      }
      [part='label'] {
        color: var(--baroni-stepper-text-label);
        font-weight: var(--baroni-stepper-font-weight);
      }
      :host([state='upcoming']) [part='label'] {
        color: var(--baroni-stepper-text-upcoming);
      }
      :host([state='error']) [part='label'] {
        color: var(--baroni-stepper-text-error);
      }
      [part='description'] {
        color: var(--baroni-stepper-text-description);
        font-size: var(--baroni-stepper-description-font-size);
        line-height: var(--baroni-stepper-description-line-height);
      }
      [part='connector'] {
        flex: 1 1 auto;
        min-inline-size: var(--baroni-stepper-connector-min-size);
        block-size: var(--baroni-stepper-connector-width);
        margin-block-start: calc((var(--baroni-stepper-indicator-size) - var(--baroni-stepper-connector-width)) / 2);
        margin-inline: var(--baroni-stepper-gap);
        background: var(--baroni-stepper-border-connector);
      }
      :host([state='complete']) [part='connector'] {
        background: var(--baroni-stepper-border-connector-complete);
      }
      :host(:last-child) [part='connector'] {
        display: none;
      }
      /* Vertical: the line runs down from the indicator, beside the text. */
      :host([data-orientation='vertical']) {
        position: relative;
        flex: none;
      }
      :host([data-orientation='vertical']) .text {
        padding-block-end: var(--baroni-stepper-vertical-step-gap);
      }
      :host([data-orientation='vertical']) [part='connector'] {
        position: absolute;
        inset-block: calc(var(--baroni-stepper-indicator-size) + var(--baroni-stepper-gap) / 2) calc(var(--baroni-stepper-gap) / 2);
        inset-inline-start: calc((var(--baroni-stepper-indicator-size) - var(--baroni-stepper-connector-width)) / 2);
        inline-size: var(--baroni-stepper-connector-width);
        min-inline-size: 0;
        block-size: auto;
        margin: 0;
      }
    `,
  ];

  constructor() {
    super();
    this.description = '';
    this.href = '';
    this.error = false;
    this.state = 'upcoming';
    this._index = 1;
    this._total = 1;
    this._stepLabel = 'Step {n} of {total}';
    this._completedLabel = 'Completed';
    this._errorLabel = 'Error';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'listitem');
  }

  #mark() {
    if (this.state === 'complete')
      return svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    if (this.state === 'error')
      return svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="12.5" r="1.25" fill="currentColor"/></svg>`;
    return html`${this._index}`;
  }

  override render() {
    const position = this._stepLabel.replace('{n}', String(this._index)).replace('{total}', String(this._total));
    const status = this.state === 'complete' ? this._completedLabel : this.state === 'error' ? this._errorLabel : '';
    const content = html`<span part="indicator" aria-hidden="true">${this.#mark()}</span
      ><span class="text"
        ><span part="label"><span class="sr-only">${position}: </span><slot></slot>${status ? html`<span class="sr-only">, ${status}</span>` : nothing}</span
        >${this.description ? html`<span part="description">${this.description}</span>` : nothing}</span
      >`;
    const current = this.state === 'current' ? 'step' : nothing;
    return html`${this.href
        ? html`<a part="step" href=${this.href} aria-current=${current}>${content}</a>`
        : html`<span part="step" aria-current=${current}>${content}</span>`}<span part="connector" aria-hidden="true"></span>`;
  }
}

defineElement('baroni-step', BaroniStep);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-step': BaroniStep;
  }
}
