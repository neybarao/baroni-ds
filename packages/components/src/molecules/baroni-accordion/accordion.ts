import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-accordion-item/accordion-item.js';
import type { BaroniAccordionItem } from '../../atoms/baroni-accordion-item/accordion-item.js';

/**
 * `<baroni-accordion>` stacks collapsible sections and moves focus between their headings with the arrow keys.
 *
 * @summary Stack of collapsible sections; several can be open, or one at a time with `exclusive`.
 *
 * @attr exclusive - Opening a section closes the others.
 *
 * @slot - `<baroni-accordion-item>` elements.
 *
 * @csspart base - The stack.
 */
export class BaroniAccordion extends BaroniElement {
  static override properties = {
    exclusive: { type: Boolean, reflect: true },
  };

  declare exclusive: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part='base'] {
        border-block-start: var(--baroni-accordion-border-width) solid var(--baroni-accordion-border-default);
      }
    `,
  ];

  constructor() {
    super();
    this.exclusive = false;
    this.addEventListener('baroni-show', this._onShow);
    this.addEventListener('keydown', this._onKeydown);
  }

  /** The items, in order. */
  get items(): BaroniAccordionItem[] {
    return [...this.children].filter((c): c is BaroniAccordionItem => c.localName === 'baroni-accordion-item');
  }

  private _onShow = (e: Event) => {
    if (!this.exclusive) return;
    const opened = e.target as BaroniAccordionItem;
    if (opened.parentElement !== this) return;
    // After the show event has reached every listener, so observers see show, then hide.
    queueMicrotask(() => {
      for (const item of this.items) {
        if (item !== opened && item.open) {
          item.open = false;
          item.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true }));
        }
      }
    });
  };

  private _onKeydown = (e: KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const path = e.composedPath();
    const trigger = path.find((n) => n instanceof HTMLElement && n.getAttribute('part') === 'trigger');
    if (!trigger) return;
    const items = this.items;
    const current = items.findIndex((i) => path.includes(i));
    if (current < 0) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next].focus();
  };

  override render() {
    return html`<div part="base"><slot></slot></div>`;
  }
}

defineElement('baroni-accordion', BaroniAccordion);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-accordion': BaroniAccordion;
  }
}
