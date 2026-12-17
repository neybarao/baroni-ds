import { LitElement, css, type CSSResultGroup } from 'lit';

/**
 * Base class for every Baroni component.
 *
 * - Shadow DOM (D36). Customization order: tokens, then slots, then CSS parts.
 * - Styles use only semantic and component tokens (`--baroni-*`), never primitives (D19).
 * - Layout uses CSS logical properties so components work in right-to-left pages (D42).
 */
export class BaroniElement extends LitElement {
  /** Shared styles. Components add their own: `static styles = [BaroniElement.baseStyles, css\`...\`]`. */
  static baseStyles: CSSResultGroup = css`
    :host {
      box-sizing: border-box;
      font-family: var(--baroni-font-family-sans);
    }
    :host([hidden]) {
      display: none !important;
    }
    *,
    *::before,
    *::after {
      box-sizing: inherit;
    }
    :focus-visible {
      outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
      outline-offset: var(--baroni-focus-ring-offset);
    }
    /* Visually hidden, still read by screen readers. */
    .sr-only {
      position: absolute;
      inline-size: 1px; /* baroni-allow: visually-hidden pattern needs a 1px box */
      block-size: 1px; /* baroni-allow: visually-hidden pattern needs a 1px box */
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `;

  static styles: CSSResultGroup = BaroniElement.baseStyles;
}

/** Registers a custom element once, so loading the library twice does not throw. */
export function defineElement(tag: string, ctor: CustomElementConstructor): void {
  if (!customElements.get(tag)) customElements.define(tag, ctor);
}
