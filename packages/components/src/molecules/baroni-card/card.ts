import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type CardVariant = 'outlined' | 'elevated' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

/**
 * `<baroni-card>` groups content about one subject, such as a project, a product or a person.
 *
 * @summary Surface that groups related content: optional media, heading, body and footer actions. Can link to a page.
 *
 * @attr variant - `outlined` (default, border on the page surface), `elevated` (raised with a shadow) or `filled` (sunken surface).
 * @attr padding - `none`, `sm`, `md` (default) or `lg`. Media always reaches the edges.
 * @attr heading - Title of the card.
 * @attr heading-level - Heading level of the title, 2 to 6. Default 3. Match the page outline.
 * @attr href - Makes the whole card a link to this page. The heading is the link text, so give the card a heading.
 *
 * @slot - Body content.
 * @slot media - Image or video shown at the top, edge to edge.
 * @slot heading - Rich heading (replaces `heading`).
 * @slot footer - Actions or meta information at the bottom.
 *
 * @csspart base - The card surface.
 * @csspart media - Wrapper of the media slot.
 * @csspart content - Heading, body and footer.
 * @csspart heading - The heading.
 * @csspart link - The link in the heading when `href` is set.
 * @csspart body - Wrapper of the default slot.
 * @csspart footer - Wrapper of the footer slot.
 */
export class BaroniCard extends BaroniElement {
  static override properties = {
    variant: { reflect: true },
    padding: { reflect: true },
    heading: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
    href: { reflect: true },
    hasMedia: { state: true },
    hasHeading: { state: true },
    hasFooter: { state: true },
  };

  declare variant: CardVariant;
  declare padding: CardPadding;
  declare heading: string;
  declare headingLevel: number;
  declare href: string;
  declare hasMedia: boolean;
  declare hasHeading: boolean;
  declare hasFooter: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_pad: var(--baroni-card-padding-md);
        --_bg: var(--baroni-card-background-default);
        --_border: var(--baroni-card-border-default);
        --_shadow: none;
        display: block;
      }
      :host([padding='none']) {
        --_pad: 0;
      }
      :host([padding='sm']) {
        --_pad: var(--baroni-card-padding-sm);
      }
      :host([padding='lg']) {
        --_pad: var(--baroni-card-padding-lg);
      }
      :host([variant='elevated']) {
        --_bg: var(--baroni-card-background-elevated);
        --_border: transparent;
        --_shadow: var(--baroni-elevation-sm);
      }
      :host([variant='filled']) {
        --_bg: var(--baroni-card-background-filled);
        --_border: transparent;
      }
      [part='base'] {
        position: relative;
        display: flex;
        flex-direction: column;
        block-size: 100%;
        overflow: hidden;
        border: var(--baroni-card-border-width) solid var(--_border);
        border-radius: var(--baroni-card-radius);
        background: var(--_bg);
        box-shadow: var(--_shadow);
        color: var(--baroni-card-text-default);
        font-size: var(--baroni-card-font-size);
        line-height: var(--baroni-card-line-height);
        transition-property: border-color, box-shadow;
        transition-duration: var(--baroni-motion-duration-md);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      :host([href]) [part='base']:hover {
        border-color: var(--baroni-card-border-hover);
      }
      :host([href][variant='elevated']) [part='base']:hover {
        border-color: transparent;
        box-shadow: var(--baroni-elevation-md);
      }
      /* Set from the link's focus events: Firefox does not update :has(a:focus-visible) here. */
      :host([href]) [part='base'][data-focus-visible] {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='media'] {
        display: block;
      }
      [part='media'][hidden],
      [part='heading'][hidden],
      [part='footer'][hidden] {
        display: none;
      }
      ::slotted([slot='media']) {
        display: block;
        inline-size: 100%;
        block-size: auto;
        object-fit: cover;
      }
      [part='content'] {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: var(--baroni-card-gap);
        padding: var(--_pad);
      }
      [part='heading'] {
        margin: 0;
        font-size: var(--baroni-card-heading-font-size);
        line-height: var(--baroni-card-heading-line-height);
        font-weight: var(--baroni-card-heading-font-weight);
      }
      [part='link'] {
        color: inherit;
        text-decoration: none;
        outline: none;
      }
      /* Stretched link: the whole card is clickable, footer actions stay on top. */
      [part='link']::after {
        content: '';
        position: absolute;
        inset: 0;
      }
      :host([href]) [part='base']:hover [part='link'] {
        text-decoration: underline;
      }
      [part='body'] {
        flex: 1;
        color: var(--baroni-card-text-body);
      }
      [part='footer'] {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--baroni-card-footer-gap);
        padding-block-start: var(--baroni-card-gap);
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'outlined';
    this.padding = 'md';
    this.heading = '';
    this.headingLevel = 3;
    this.href = '';
    this.hasMedia = false;
    this.hasHeading = false;
    this.hasFooter = false;
  }

  #slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || (n.textContent ?? '').trim());
    if (slot.name === 'media') this.hasMedia = filled;
    if (slot.name === 'heading') this.hasHeading = filled;
    if (slot.name === 'footer') this.hasFooter = filled;
  }

  private _linkFocus = (e: FocusEvent) => {
    const link = e.currentTarget as HTMLElement;
    const base = this.renderRoot.querySelector('[part="base"]');
    base?.toggleAttribute('data-focus-visible', e.type === 'focus' && link.matches(':focus-visible'));
  };

  override render() {
    const level = Math.min(6, Math.max(2, Math.round(this.headingLevel) || 3));
    const showHeading = Boolean(this.heading) || this.hasHeading;
    const label = html`<slot name="heading" @slotchange=${this.#slotChange}>${this.heading}</slot>`;
    return html`<div part="base">
      <div part="media" ?hidden=${!this.hasMedia}><slot name="media" @slotchange=${this.#slotChange}></slot></div>
      <div part="content">
        <div part="heading" role="heading" aria-level=${level} ?hidden=${!showHeading}>
          ${this.href ? html`<a part="link" href=${this.href} @focus=${this._linkFocus} @blur=${this._linkFocus}>${label}</a>` : label}
        </div>
        <div part="body"><slot></slot></div>
        <div part="footer" ?hidden=${!this.hasFooter}><slot name="footer" @slotchange=${this.#slotChange}></slot></div>
      </div>
    </div>`;
  }
}

defineElement('baroni-card', BaroniCard);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-card': BaroniCard;
  }
}
