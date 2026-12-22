import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * `<baroni-spinner>` is a turning circle for a wait of unknown length.
 *
 * @summary Indeterminate circular loading indicator in five sizes.
 *
 * @attr label - Accessible name. Default "Loading". Translate it, or say what loads ("Loading comments").
 * @attr size - `xs`, `sm`, `md` (default), `lg` or `xl`: 16, 20, 24, 32 and 40px, like icons.
 *
 * @csspart base - The circle (role=progressbar).
 */
export class BaroniSpinner extends BaroniElement {
  static override properties = {
    label: {},
    size: { reflect: true },
  };

  declare label: string;
  declare size: SpinnerSize;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_size: var(--baroni-progress-spinner-size-md);
        display: inline-flex;
        vertical-align: middle;
      }
      :host([size='xs']) { --_size: var(--baroni-progress-spinner-size-xs); }
      :host([size='sm']) { --_size: var(--baroni-progress-spinner-size-sm); }
      :host([size='lg']) { --_size: var(--baroni-progress-spinner-size-lg); }
      :host([size='xl']) { --_size: var(--baroni-progress-spinner-size-xl); }
      [part='base'] {
        box-sizing: border-box;
        inline-size: var(--_size);
        block-size: var(--_size);
        border: var(--baroni-progress-spinner-width) solid var(--baroni-progress-color-track);
        border-block-start-color: var(--baroni-progress-color-brand);
        border-radius: 50%;
        /* Essential motion: keeps turning with reduced motion, only slower. */
        animation: spin var(--baroni-progress-duration) linear infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='base'] { animation-duration: var(--baroni-progress-duration-reduced); }
      }
      @keyframes spin { to { transform: rotate(360deg); } }
      @media (forced-colors: active) {
        [part='base'] { border-color: GrayText; border-block-start-color: Highlight; }
      }
    `,
  ];

  constructor() {
    super();
    this.label = 'Loading';
    this.size = 'md';
  }

  override render() {
    return html`<span part="base" role="progressbar" aria-label=${this.label || 'Loading'}></span>`;
  }
}

defineElement('baroni-spinner', BaroniSpinner);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-spinner': BaroniSpinner;
  }
}
