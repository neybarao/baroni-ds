import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type SkeletonShape = 'text' | 'rect' | 'circle';

/**
 * `<baroni-skeleton>` is a pulsing placeholder that shows where content will appear while it loads.
 *
 * @summary Loading placeholder for text lines, rectangles (images, cards) and circles (avatars).
 *
 * @attr shape - `text` (default; lines that follow the surrounding font size), `rect` or `circle`.
 * @attr lines - Number of text lines (shape `text`). The last of several lines is shorter. Default 1.
 *
 * @csspart base - The placeholder box (or the box of each line).
 */
export class BaroniSkeleton extends BaroniElement {
  static override properties = {
    shape: { reflect: true },
    lines: { type: Number },
  };

  declare shape: SkeletonShape;
  declare lines: number;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      :host([shape='circle']) {
        display: inline-block;
        inline-size: var(--baroni-skeleton-circle-size);
        block-size: var(--baroni-skeleton-circle-size);
        vertical-align: middle;
      }
      :host([shape='rect']) {
        block-size: var(--baroni-skeleton-rect-height);
      }
      .lines {
        display: flex;
        flex-direction: column;
        /* Lines follow the surrounding text: glyph-high bars, line-height apart. */
        gap: 0.5em;
      }
      [part='base'] {
        background: var(--baroni-skeleton-background-default);
        border-radius: var(--baroni-skeleton-radius-rect);
        animation: pulse var(--baroni-skeleton-duration) var(--baroni-motion-easing-standard) infinite alternate;
      }
      .lines [part='base'] {
        block-size: 1em;
        border-radius: var(--baroni-skeleton-radius-text);
      }
      .lines [part='base']:last-child:not(:first-child) {
        inline-size: 60%;
      }
      :host([shape='rect']) [part='base'],
      :host([shape='circle']) [part='base'] {
        inline-size: 100%;
        block-size: 100%;
      }
      :host([shape='circle']) [part='base'] {
        border-radius: var(--baroni-skeleton-radius-circle);
      }
      @keyframes pulse {
        to { opacity: 0.5; }
      }
      /* Decorative motion: it stops for people who ask for less motion. */
      @media (prefers-reduced-motion: reduce) {
        [part='base'] { animation: none; }
      }
      @media (forced-colors: active) {
        [part='base'] { background: GrayText; }
      }
    `,
  ];

  constructor() {
    super();
    this.shape = 'text';
    this.lines = 1;
  }

  override connectedCallback() {
    super.connectedCallback();
    // A placeholder has nothing to say: the region that loads carries aria-busy and a status message.
    this.setAttribute('aria-hidden', 'true');
  }

  override render() {
    if (this.shape === 'rect' || this.shape === 'circle') return html`<div part="base"></div>`;
    const n = Math.max(1, Math.floor(this.lines) || 1);
    return html`<div class="lines">${Array.from({ length: n }, () => html`<div part="base"></div>`)}</div>`;
  }
}

defineElement('baroni-skeleton', BaroniSkeleton);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-skeleton': BaroniSkeleton;
  }
}
