import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

/**
 * `<baroni-container>` centers page content and limits its width, with space at the screen edges.
 *
 * @summary Layout primitive: centered content with a maximum width from the breakpoint scale and inline padding.
 *
 * @attr size - Maximum width: `sm` (40rem), `md` (48rem), `lg` (64rem, default), `xl` (80rem), `2xl` (96rem) or `full` (no limit).
 * @attr flush - Removes the inline padding, for content that already has its own.
 *
 * @slot - The content.
 */
export class BaroniContainer extends BaroniElement {
  static override properties = {
    size: { reflect: true },
    flush: { type: Boolean, reflect: true },
  };

  declare size: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  declare flush: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        box-sizing: border-box;
        inline-size: 100%;
        max-inline-size: var(--_max, var(--baroni-layout-container-max-width));
        margin-inline: auto;
        padding-inline: var(--baroni-layout-container-padding-inline);
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --_max: var(--baroni-breakpoint-sm);
      }
      :host([size='md']) {
        --_max: var(--baroni-breakpoint-md);
      }
      :host([size='xl']) {
        --_max: var(--baroni-breakpoint-xl);
      }
      :host([size='2xl']) {
        --_max: var(--baroni-breakpoint-2xl);
      }
      :host([size='full']) {
        --_max: none;
      }
      :host([flush]) {
        padding-inline: var(--baroni-space-none);
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'lg';
    this.flush = false;
  }

  override render() {
    return html`<slot></slot>`;
  }
}

defineElement('baroni-container', BaroniContainer);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-container': BaroniContainer;
  }
}
