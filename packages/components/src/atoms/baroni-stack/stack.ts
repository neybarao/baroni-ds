import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { gapStyles, type SpaceStep } from '../../shared/layout-gap.js';

/**
 * `<baroni-stack>` lays its children out in a column or a row with an even gap from the space scale.
 *
 * @summary Layout primitive: children in a column (default) or a row, spaced by a space token, with alignment and wrapping.
 *
 * @attr direction - `vertical` (default, a column) or `horizontal` (a row; follows the page direction).
 * @attr gap - Space between children, from the space scale: `none`, `3xs`, `2xs`, `xs`, `sm`, `md` (default), `lg`, `xl`, `2xl`, `3xl`.
 * @attr align - Cross-axis alignment: `stretch` (default), `start`, `center`, `end` or `baseline` (rows).
 * @attr justify - Main-axis distribution: `start` (default), `center`, `end` or `between`.
 * @attr wrap - Children move to a new line when they do not fit (rows).
 *
 * @slot - The children.
 */
export class BaroniStack extends BaroniElement {
  static override properties = {
    direction: { reflect: true },
    gap: { reflect: true },
    align: { reflect: true },
    justify: { reflect: true },
    wrap: { type: Boolean, reflect: true },
  };

  declare direction: 'vertical' | 'horizontal';
  declare gap: SpaceStep;
  declare align: 'stretch' | 'start' | 'center' | 'end' | 'baseline';
  declare justify: 'start' | 'center' | 'end' | 'between';
  declare wrap: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    gapStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--_gap, var(--baroni-layout-stack-gap));
        min-inline-size: 0;
      }
      :host([hidden]) {
        display: none;
      }
      :host([direction='horizontal']) {
        flex-direction: row;
      }
      :host([wrap]) {
        flex-wrap: wrap;
      }
      :host([align='start']) {
        align-items: flex-start;
      }
      :host([align='center']) {
        align-items: center;
      }
      :host([align='end']) {
        align-items: flex-end;
      }
      :host([align='baseline']) {
        align-items: baseline;
      }
      :host([justify='center']) {
        justify-content: center;
      }
      :host([justify='end']) {
        justify-content: flex-end;
      }
      :host([justify='between']) {
        justify-content: space-between;
      }
    `,
  ];

  constructor() {
    super();
    this.direction = 'vertical';
    this.gap = 'md';
    this.align = 'stretch';
    this.justify = 'start';
    this.wrap = false;
  }

  override render() {
    return html`<slot></slot>`;
  }
}

defineElement('baroni-stack', BaroniStack);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-stack': BaroniStack;
  }
}
