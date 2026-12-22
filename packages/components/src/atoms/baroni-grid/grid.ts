import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { gapStyles, type SpaceStep } from '../../shared/layout-gap.js';

/**
 * `<baroni-grid>` lays its children out in equal columns, a fixed number or as many as fit.
 *
 * @summary Layout primitive: equal-width columns (1 to 12) or responsive columns with a minimum width, spaced by a space token.
 *
 * @attr columns - Number of equal columns, 1 (default) to 12. Ignored when `min-column` is set.
 * @attr min-column - Minimum column width as a CSS length, such as `15rem`: the grid fits as many columns as the width allows (responsive without breakpoints).
 * @attr gap - Space between cells, from the space scale: `none`, `3xs`, `2xs`, `xs`, `sm`, `md` (default), `lg`, `xl`, `2xl`, `3xl`.
 * @attr align - Vertical alignment of cells in a row: `stretch` (default), `start`, `center` or `end`.
 *
 * @slot - The cells. A child can span columns with the CSS `grid-column` property.
 */
export class BaroniGrid extends BaroniElement {
  static override properties = {
    columns: { type: Number, reflect: true },
    minColumn: { attribute: 'min-column', reflect: true },
    gap: { reflect: true },
    align: { reflect: true },
  };

  declare columns: number;
  declare minColumn: string | undefined;
  declare gap: SpaceStep;
  declare align: 'stretch' | 'start' | 'center' | 'end';

  static override styles = [
    BaroniElement.baseStyles,
    gapStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: repeat(var(--_cols, 1), minmax(0, 1fr));
        gap: var(--_gap, var(--baroni-layout-grid-gap));
        min-inline-size: 0;
      }
      :host([hidden]) {
        display: none;
      }
      :host([min-column]) {
        grid-template-columns: repeat(auto-fill, minmax(min(var(--_min), 100%), 1fr));
      }
      :host([align='start']) {
        align-items: start;
      }
      :host([align='center']) {
        align-items: center;
      }
      :host([align='end']) {
        align-items: end;
      }
    `,
  ];

  constructor() {
    super();
    this.columns = 1;
    this.gap = 'md';
    this.align = 'stretch';
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('columns')) {
      const n = Math.min(12, Math.max(1, Math.round(Number(this.columns) || 1)));
      this.style.setProperty('--_cols', String(n));
    }
    if (changed.has('minColumn')) {
      if (this.minColumn) this.style.setProperty('--_min', this.minColumn);
      else this.style.removeProperty('--_min');
    }
  }

  override render() {
    return html`<slot></slot>`;
  }
}

defineElement('baroni-grid', BaroniGrid);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-grid': BaroniGrid;
  }
}
