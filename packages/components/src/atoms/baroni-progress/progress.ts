import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type ProgressVariant = 'brand' | 'success' | 'warning' | 'danger';
export type ProgressSize = 'sm' | 'md';

/**
 * `<baroni-progress>` is a horizontal bar that shows how far a task has gone.
 *
 * @summary Progress bar, determinate (value) or indeterminate (no value), with a label.
 *
 * @attr value - Current progress, from 0 to `max`. Leave it out while the amount is unknown: the bar becomes indeterminate.
 * @attr max - Value of a finished task. Default 100.
 * @attr label - What is in progress, for example "Uploading report.pdf". Always give it: it names the progress bar.
 * @attr hide-label - Keeps the label for screen readers but does not show it.
 * @attr show-value - Shows the percentage next to the label.
 * @attr variant - `brand` (default), `success`, `warning` or `danger`.
 * @attr size - `sm` (4px) or `md` (8px, default).
 *
 * @csspart label - The visible label.
 * @csspart value - The visible percentage.
 * @csspart track - The bar (role=progressbar).
 * @csspart fill - The filled part.
 */
export class BaroniProgress extends BaroniElement {
  static override properties = {
    value: { type: Number },
    max: { type: Number },
    label: {},
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
  };

  declare value: number | null;
  declare max: number;
  declare label: string;
  declare hideLabel: boolean;
  declare showValue: boolean;
  declare variant: ProgressVariant;
  declare size: ProgressSize;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_fill: var(--baroni-progress-color-brand);
        --_height: var(--baroni-progress-height-md);
        display: block;
      }
      :host([variant='success']) { --_fill: var(--baroni-progress-color-success); }
      :host([variant='warning']) { --_fill: var(--baroni-progress-color-warning); }
      :host([variant='danger']) { --_fill: var(--baroni-progress-color-danger); }
      :host([size='sm']) { --_height: var(--baroni-progress-height-sm); }
      .header {
        display: flex;
        justify-content: space-between;
        gap: var(--baroni-space-sm);
        margin-block-end: var(--baroni-progress-gap);
        font-size: var(--baroni-progress-font-size);
        line-height: var(--baroni-progress-line-height);
      }
      [part='label'] {
        color: var(--baroni-progress-text-default);
        font-weight: var(--baroni-progress-font-weight);
      }
      [part='value'] {
        margin-inline-start: auto;
        color: var(--baroni-progress-text-value);
        font-variant-numeric: tabular-nums;
      }
      [part='track'] {
        position: relative;
        block-size: var(--_height);
        overflow: hidden;
        border-radius: var(--baroni-progress-radius);
        background: var(--baroni-progress-color-track);
      }
      [part='fill'] {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 0;
        inline-size: var(--_pct);
        border-radius: inherit;
        background: var(--_fill);
        transition: inline-size var(--baroni-progress-transition-duration) var(--baroni-motion-easing-standard);
      }
      .indeterminate [part='fill'] {
        inline-size: 40%;
        animation: slide var(--baroni-progress-duration) var(--baroni-motion-easing-standard) infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        .indeterminate [part='fill'] { animation-duration: var(--baroni-progress-duration-reduced); }
      }
      /* Logical inset, so the bar also runs from the start edge in right-to-left pages. */
      @keyframes slide {
        from { inset-inline-start: -40%; }
        to { inset-inline-start: 100%; }
      }
      @media (forced-colors: active) {
        [part='track'] { border: 1px solid CanvasText; /* baroni-allow: forced-colors hairline */ }
        [part='fill'] { background: Highlight; }
      }
    `,
  ];

  constructor() {
    super();
    this.value = null;
    this.max = 100;
    this.label = '';
    this.hideLabel = false;
    this.showValue = false;
    this.variant = 'brand';
    this.size = 'md';
  }

  /** Progress from 0 to 1, or null when indeterminate. */
  get fraction(): number | null {
    if (this.value === null || this.value === undefined || Number.isNaN(this.value)) return null;
    const max = this.max > 0 ? this.max : 100;
    return Math.min(1, Math.max(0, this.value / max));
  }

  override render() {
    const f = this.fraction;
    const pct = f === null ? null : Math.round(f * 100);
    const max = this.max > 0 ? this.max : 100;
    const header = this.label || (this.showValue && pct !== null);
    return html`
      ${header
        ? html`<div class="header ${this.hideLabel ? 'sr-only' : ''}">
            <span part="label" id="label">${this.label}</span>
            ${this.showValue && pct !== null ? html`<span part="value" aria-hidden="true">${pct}%</span>` : nothing}
          </div>`
        : nothing}
      <div
        part="track"
        class=${f === null ? 'indeterminate' : ''}
        role="progressbar"
        aria-labelledby=${this.label ? 'label' : nothing}
        aria-valuemin="0"
        aria-valuemax=${max}
        aria-valuenow=${f === null ? nothing : Math.min(max, Math.max(0, this.value as number))}
        aria-valuetext=${pct === null ? nothing : `${pct}%`}
        style=${f === null ? nothing : `--_pct: ${f * 100}%`}
      >
        <div part="fill"></div>
      </div>
    `;
  }
}

defineElement('baroni-progress', BaroniProgress);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-progress': BaroniProgress;
  }
}
