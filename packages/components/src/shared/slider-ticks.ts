import { css, html, nothing, type TemplateResult } from 'lit';

/** Most tick marks drawn; a finer tick-step draws none (and warns once). */
export const MAX_TICKS = 101;

/**
 * Values that get a tick mark, from `min` to `max` every `tickStep`. Empty when ticks are off,
 * the range is empty or the ticks would be more than {@link MAX_TICKS}.
 */
export function tickValues(min: number, max: number, tickStep: number): number[] {
  if (!(tickStep > 0) || !(max > min)) return [];
  const count = Math.floor((max - min) / tickStep + 1e-9) + 1;
  if (count > MAX_TICKS) return [];
  return Array.from({ length: count }, (_, i) => Number((min + i * tickStep).toFixed(10)));
}

/**
 * Styles for {@link renderTicks}. The ticks sit under the track and line up with the thumb centre:
 * the thumb travels from half its size after the start to half its size before the end.
 */
export const tickStyles = css`
  .ticks {
    position: relative;
    block-size: var(--baroni-slider-tick-height);
    /* Pull the row up from the bottom of the input box to just under the track. */
    margin-block-start: calc(
      (var(--baroni-slider-track-height) - var(--baroni-slider-height)) / 2 + var(--baroni-slider-tick-gap) - var(--baroni-input-field-gap)
    );
    color: var(--baroni-input-color-help);
    font-size: var(--baroni-input-help-font-size);
    line-height: var(--baroni-input-help-line-height);
    font-variant-numeric: tabular-nums;
    pointer-events: none;
  }
  .ticks.labelled {
    block-size: calc(var(--baroni-slider-tick-height) + var(--baroni-slider-tick-gap) + var(--baroni-input-help-line-height));
  }
  .tick {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: calc(var(--baroni-slider-thumb-size) / 2 + (100% - var(--baroni-slider-thumb-size)) * var(--_p));
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--baroni-slider-tick-gap);
    translate: -50% 0;
    white-space: nowrap;
  }
  :host(:dir(rtl)) .tick {
    translate: 50% 0;
  }
  .tick::before {
    content: '';
    inline-size: var(--baroni-slider-tick-width);
    block-size: var(--baroni-slider-tick-height);
    border-radius: var(--baroni-slider-radius);
    background: var(--baroni-slider-tick-default);
  }
  :host([disabled]) .ticks {
    color: var(--baroni-input-color-text-disabled);
  }
  :host([disabled]) .tick::before {
    background: var(--baroni-slider-tick-disabled);
  }
  @media (forced-colors: active) {
    .tick::before {
      background: CanvasText;
    }
  }
`;

/**
 * Tick marks (and optional labels) under a slider track. Decorative: hidden from assistive technology,
 * because the value itself is announced by the range input.
 */
export function renderTicks(
  min: number,
  max: number,
  tickStep: number,
  labels: boolean,
  format: (v: number) => string,
): TemplateResult | typeof nothing {
  const values = tickValues(min, max, tickStep);
  if (!values.length) return nothing;
  return html`<div part="ticks" class=${labels ? 'ticks labelled' : 'ticks'} aria-hidden="true">
    ${values.map((v) => html`<span class="tick" style="--_p: ${(v - min) / (max - min)}">${labels ? format(v) : nothing}</span>`)}
  </div>`;
}
