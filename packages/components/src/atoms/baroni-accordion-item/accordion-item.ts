import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

// hidden="until-found" only where the browser supports it; elsewhere our display:block rule would show the content.
const UNTIL_FOUND = typeof HTMLElement !== 'undefined' && 'onbeforematch' in HTMLElement.prototype;

/**
 * `<baroni-accordion-item>` is one section of an accordion: a heading with a button that shows or hides its content.
 *
 * @summary Collapsible section: heading button plus content panel. Content can be found with find in page.
 *
 * @attr heading - Text of the heading button.
 * @attr heading-level - Heading level, 2 to 6. Default 3. Match the page outline.
 * @attr open - Shows the content.
 * @attr disabled - The section cannot be opened or closed.
 *
 * @slot - The content.
 * @slot heading - Rich heading content (replaces `heading`).
 *
 * @csspart heading - The heading (role=heading).
 * @csspart trigger - The button.
 * @csspart icon - The chevron.
 * @csspart panel - The content region.
 *
 * @event baroni-show - The section opened (by the person or by find in page).
 * @event baroni-hide - The section closed.
 */
export class BaroniAccordionItem extends BaroniElement {
  static override properties = {
    heading: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare heading: string;
  declare headingLevel: number;
  declare open: boolean;
  declare disabled: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        border-block-end: var(--baroni-accordion-border-width) solid var(--baroni-accordion-border-default);
      }
      [part='heading'] {
        margin: 0;
      }
      [part='trigger'] {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: var(--baroni-accordion-trigger-gap);
        inline-size: 100%;
        min-block-size: var(--baroni-accordion-trigger-min-height);
        padding-block: var(--baroni-accordion-trigger-padding-block);
        padding-inline: var(--baroni-accordion-trigger-padding-inline);
        border-radius: var(--baroni-accordion-trigger-radius);
        color: var(--baroni-accordion-trigger-text-default);
        font-size: var(--baroni-accordion-trigger-font-size);
        line-height: var(--baroni-accordion-trigger-line-height);
        font-weight: var(--baroni-accordion-trigger-font-weight);
        text-align: start;
        cursor: pointer;
        transition: background-color var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      [part='trigger']:hover {
        background: var(--baroni-accordion-trigger-background-hover);
      }
      [part='trigger']:active {
        background: var(--baroni-accordion-trigger-background-active);
      }
      [part='trigger']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      :host([disabled]) [part='trigger'] {
        color: var(--baroni-accordion-trigger-text-disabled);
        background: none;
        cursor: not-allowed;
      }
      .label {
        flex: 1;
        min-inline-size: 0;
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        color: var(--baroni-accordion-trigger-icon-default);
        font-size: var(--baroni-accordion-trigger-icon-size);
        transition: transform var(--baroni-motion-duration-md) var(--baroni-motion-easing-standard);
      }
      :host([open]) [part='icon'] {
        transform: rotate(180deg);
      }
      :host([disabled]) [part='icon'] {
        color: inherit;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='panel'] {
        padding-inline: var(--baroni-accordion-panel-padding-inline);
        padding-block-end: var(--baroni-accordion-panel-padding-block-end);
        color: var(--baroni-accordion-panel-text-default);
        font-size: var(--baroni-accordion-panel-font-size);
        line-height: var(--baroni-accordion-panel-line-height);
      }
      [part='panel'][hidden] {
        display: none;
      }
      /* hidden=until-found keeps the content searchable; the browser hides it with content-visibility. */
      [part='panel'][hidden='until-found'] {
        display: block;
        padding-block: 0;
      }
    `,
  ];

  constructor() {
    super();
    this.heading = '';
    this.headingLevel = 3;
    this.open = false;
    this.disabled = false;
  }

  private _emit(type: string) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  }

  private _toggle() {
    if (this.disabled) return;
    this.open = !this.open;
    this._emit(this.open ? 'baroni-show' : 'baroni-hide');
  }

  private _beforeMatch = () => {
    if (this.open) return;
    this.open = true;
    this._emit('baroni-show');
  };

  /** Focuses the heading button. */
  override focus(options?: FocusOptions) {
    this.renderRoot.querySelector<HTMLButtonElement>('[part="trigger"]')?.focus(options);
  }

  override updated(changed: PropertyValues<this>) {
    // Lit cannot set hidden="until-found" declaratively in every browser, so set it by hand.
    const panel = this.renderRoot.querySelector<HTMLElement>('[part="panel"]');
    if (panel && (changed.has('open') || changed.has('disabled'))) {
      if (this.open) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', this.disabled || !UNTIL_FOUND ? '' : 'until-found');
    }
  }

  override render() {
    const level = Math.min(6, Math.max(2, Math.round(this.headingLevel) || 3));
    return html`<div part="heading" role="heading" aria-level=${level}>
        <button
          part="trigger"
          id="trigger"
          type="button"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="panel"
          aria-disabled=${this.disabled ? 'true' : 'false'}
          @click=${this._toggle}
        >
          <span class="label"><slot name="heading">${this.heading}</slot></span>
          <span part="icon" aria-hidden="true"><baroni-icon name="chevron-down" size="inherit"></baroni-icon></span>
        </button>
      </div>
      <div part="panel" id="panel" role="region" aria-labelledby="trigger" @beforematch=${this._beforeMatch}><slot></slot></div>`;
  }
}

defineElement('baroni-accordion-item', BaroniAccordionItem);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-accordion-item': BaroniAccordionItem;
  }
}
