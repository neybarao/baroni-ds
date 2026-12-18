import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniBreadcrumbItem } from '../../atoms/baroni-breadcrumb-item/breadcrumb-item.js';

/**
 * `<baroni-breadcrumb>` shows where the current page sits in the site's hierarchy, with links to the pages above it.
 *
 * @summary Navigation trail (nav > ordered list) of baroni-breadcrumb-item links; the last item is the current page.
 *
 * @attr label - Accessible name of the navigation landmark. Default "Breadcrumb" (translate it).
 *
 * @slot - `baroni-breadcrumb-item` elements, from the top level to the current page.
 *
 * @csspart nav - The `<nav>` landmark.
 * @csspart list - The ordered list.
 */
export class BaroniBreadcrumb extends BaroniElement {
  static override properties = {
    label: {},
  };

  declare label: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part='list'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: var(--baroni-breadcrumb-gap);
        margin: 0;
        padding: 0;
        list-style: none;
      }
    `,
  ];

  constructor() {
    super();
    this.label = 'Breadcrumb';
  }

  #sync = () => {
    const items = [...this.children].filter((c): c is BaroniBreadcrumbItem => c instanceof BaroniBreadcrumbItem);
    if (!items.length) return;
    // The last item is the current page unless the author marked another one.
    if (!items.some((i) => i.current && !i.hasAttribute('data-auto-current'))) {
      for (const i of items) {
        if (i.hasAttribute('data-auto-current')) {
          i.current = false;
          i.removeAttribute('data-auto-current');
        }
      }
      const last = items[items.length - 1];
      if (!last.current) {
        last.current = true;
        last.setAttribute('data-auto-current', '');
      }
    }
  };

  override render() {
    return html`<nav part="nav" aria-label=${this.label}><ol part="list" role="list"><slot @slotchange=${this.#sync}></slot></ol></nav>`;
  }
}

defineElement('baroni-breadcrumb', BaroniBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-breadcrumb': BaroniBreadcrumb;
  }
}
