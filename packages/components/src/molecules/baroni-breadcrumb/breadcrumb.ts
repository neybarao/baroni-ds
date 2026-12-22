import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniBreadcrumbItem } from '../../atoms/baroni-breadcrumb-item/breadcrumb-item.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-menu-item/menu-item.js';
import '../baroni-dropdown-menu/dropdown-menu.js';

/**
 * `<baroni-breadcrumb>` shows where the current page sits in the site's hierarchy, with links to the pages above it.
 *
 * @summary Navigation trail (nav > ordered list) of baroni-breadcrumb-item links; the last item is the current page.
 *
 * @attr label - Accessible name of the navigation landmark. Default "Breadcrumb" (translate it).
 * @attr max-items - Collapses long trails: with more items than this, shows the first item, a menu button with the hidden ones and the last `max-items - 1` items. Default 0 (never collapse); minimum 2.
 * @attr more-label - Accessible name of the menu button of a collapsed trail. Default "Show more breadcrumbs" (translate it).
 *
 * @slot - `baroni-breadcrumb-item` elements, from the top level to the current page.
 *
 * @csspart nav - The `<nav>` landmark.
 * @csspart list - The ordered list.
 * @csspart more - The list item that holds the menu of hidden items.
 * @csspart more-button - The button that opens that menu.
 */
export class BaroniBreadcrumb extends BaroniElement {
  static override properties = {
    label: {},
    maxItems: { type: Number, attribute: 'max-items' },
    moreLabel: { attribute: 'more-label' },
    _hidden: { state: true },
  };

  declare label: string;
  declare maxItems: number;
  declare moreLabel: string;
  declare _hidden: { label: string; href: string }[];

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
      [part='more'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-breadcrumb-gap);
      }
      .separator {
        display: inline-flex;
        color: var(--baroni-breadcrumb-separator-default);
        font-size: var(--baroni-breadcrumb-separator-size);
      }
      [part='more-button'] {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding-inline: var(--baroni-breadcrumb-more-padding-inline);
        border-radius: var(--baroni-breadcrumb-radius);
        color: var(--baroni-breadcrumb-text-default);
        font-size: var(--baroni-breadcrumb-icon-size);
        line-height: var(--baroni-breadcrumb-line-height);
        cursor: pointer;
      }
      [part='more-button']:hover {
        background: var(--baroni-breadcrumb-background-hover);
        color: var(--baroni-breadcrumb-text-hover);
      }
      [part='more-button']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
    `,
  ];

  constructor() {
    super();
    this.label = 'Breadcrumb';
    this.maxItems = 0;
    this.moreLabel = 'Show more breadcrumbs';
    this._hidden = [];
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('maxItems')) this.#sync();
  }

  /** Moves items between the slots: first item, hidden items (no slot, so not rendered) and the rest. */
  #collapse(items: BaroniBreadcrumbItem[]) {
    const max = this.maxItems > 0 ? Math.max(2, Math.floor(this.maxItems)) : 0;
    const collapse = max > 0 && items.length > max;
    const hidden = collapse ? items.slice(1, items.length - (max - 1)) : [];
    items.forEach((item, i) => {
      const slot = !collapse ? '' : i === 0 ? 'first' : hidden.includes(item) ? 'collapsed' : '';
      if (slot) {
        if (item.slot !== slot) item.slot = slot;
      } else if (item.hasAttribute('slot')) item.removeAttribute('slot');
    });
    const next = hidden.map((i) => ({ label: (i.textContent ?? '').trim(), href: i.href }));
    if (JSON.stringify(next) !== JSON.stringify(this._hidden)) this._hidden = next;
  }

  #sync = () => {
    const items = [...this.children].filter((c): c is BaroniBreadcrumbItem => c instanceof BaroniBreadcrumbItem);
    if (!items.length) return;
    this.#collapse(items);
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
    const more = this._hidden.length
      ? html`<li part="more">
          <span class="separator" aria-hidden="true"><baroni-icon name="chevron-right" size="inherit" flip-rtl></baroni-icon></span>
          <baroni-dropdown-menu label=${this.moreLabel}>
            <button part="more-button" slot="trigger" type="button" aria-label=${this.moreLabel}>
              <baroni-icon name="more-horizontal" size="inherit"></baroni-icon>
            </button>
            ${this._hidden.map((i) => html`<baroni-menu-item href=${i.href || nothing}>${i.label}</baroni-menu-item>`)}
          </baroni-dropdown-menu>
        </li>`
      : nothing;
    return html`<nav part="nav" aria-label=${this.label}>
      <ol part="list" role="list"><slot name="first" @slotchange=${this.#sync}></slot>${more}<slot @slotchange=${this.#sync}></slot></ol>
    </nav>`;
  }
}

defineElement('baroni-breadcrumb', BaroniBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-breadcrumb': BaroniBreadcrumb;
  }
}
