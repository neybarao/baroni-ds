import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type DividerOrientation = 'horizontal' | 'vertical';

/**
 * `<baroni-divider>` is a thin rule that separates groups of content, with an optional short label.
 *
 * @summary Horizontal or vertical rule, optionally with a centered label.
 *
 * @attr orientation - `horizontal` (default) or `vertical`. A vertical divider takes the height of its flex row.
 * @attr strong - Uses the stronger border color.
 * @attr decorative - Hides the divider from assistive technology when the layout already shows the grouping.
 *
 * @slot - Optional label (horizontal only), such as "or". With a label the rule is decorative and the text is read.
 *
 * @csspart base - The divider box.
 * @csspart line - Each side of the rule.
 * @csspart label - The label wrapper.
 */
export class BaroniDivider extends BaroniElement {
  static override properties = {
    orientation: { reflect: true },
    strong: { type: Boolean, reflect: true },
    decorative: { type: Boolean, reflect: true },
    _hasLabel: { state: true },
  };

  declare orientation: DividerOrientation;
  declare strong: boolean;
  declare decorative: boolean;
  declare _hasLabel: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_color: var(--baroni-divider-border-default);
        display: block;
      }
      :host([strong]) {
        --_color: var(--baroni-divider-border-strong);
      }
      :host([orientation='vertical']) {
        display: inline-block;
        align-self: stretch;
        min-block-size: 1lh;
        vertical-align: middle;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-divider-label-gap);
        block-size: 100%;
      }
      :host([orientation='vertical']) [part='base'] {
        flex-direction: column;
      }
      [part='line'] {
        flex: 1;
        border-block-start: var(--baroni-divider-border-width) solid var(--_color);
      }
      /* Without a label one line is enough (the gap would leave a hole between two). */
      [part='line']:last-child {
        display: none;
      }
      :host([orientation='vertical']) [part='line'] {
        border-block-start: 0;
        border-inline-start: var(--baroni-divider-border-width) solid var(--_color);
      }
      [part='label'] {
        color: var(--baroni-divider-text-label);
        font-size: var(--baroni-divider-label-font-size);
        line-height: var(--baroni-divider-label-line-height);
        white-space: nowrap;
      }
      [part='label'][hidden] {
        display: none;
      }
      .labeled [part='line']:last-child {
        display: block;
      }
      @media (forced-colors: active) {
        [part='line'] {
          border-color: CanvasText;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.strong = false;
    this.decorative = false;
    this._hasLabel = false;
  }

  override updated(): void {
    // A separator's children are presentational, so a labeled divider is plain text between two decorative lines.
    if (this.decorative || this._hasLabel) {
      this.removeAttribute('role');
      this.removeAttribute('aria-orientation');
      if (this.decorative) this.setAttribute('aria-hidden', 'true');
      else this.removeAttribute('aria-hidden');
      return;
    }
    this.removeAttribute('aria-hidden');
    this.setAttribute('role', 'separator');
    if (this.orientation === 'vertical') this.setAttribute('aria-orientation', 'vertical');
    else this.removeAttribute('aria-orientation');
  }

  #onSlot(e: Event): void {
    const slot = e.target as HTMLSlotElement;
    this._hasLabel =
      this.orientation !== 'vertical' &&
      slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim());
  }

  override render() {
    const labeled = this._hasLabel && this.orientation !== 'vertical';
    return html`<div part="base" class=${labeled ? 'labeled' : ''}>
      <span part="line" aria-hidden="true"></span>
      <span part="label" ?hidden=${!labeled}><slot @slotchange=${this.#onSlot}></slot></span>
      <span part="line" aria-hidden="true"></span>
    </div>`;
  }
}

defineElement('baroni-divider', BaroniDivider);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-divider': BaroniDivider;
  }
}
