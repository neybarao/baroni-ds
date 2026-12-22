import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniSideNavItem } from '../../atoms/baroni-side-nav-item/side-nav-item.js';
import { BaroniSideNavGroup } from '../../molecules/baroni-side-nav-group/side-nav-group.js';

/**
 * `<baroni-side-nav>` is the vertical navigation of an app: a navigation landmark with links, optionally grouped.
 * People move through it with Tab; collapsible groups open with Enter or Space. On small screens, put it in a
 * `<baroni-drawer>`.
 *
 * @summary Navigation landmark with a vertical list of links (baroni-side-nav-item) and groups (baroni-side-nav-group), header and footer slots.
 *
 * @attr label - Accessible name of the navigation landmark. Default "Main" (translate it).
 * @attr current-href - Marks as current the item whose href equals this value (for example `location.pathname`), and clears the others.
 *
 * @slot - `baroni-side-nav-item` and `baroni-side-nav-group` elements.
 * @slot header - Content above the links, such as a logo or a workspace switcher.
 * @slot footer - Content below the links, such as the account menu.
 *
 * @csspart nav - The `<nav>` landmark.
 * @csspart list - The list of links and groups.
 */
export class BaroniSideNav extends BaroniElement {
  static override properties = {
    label: {},
    currentHref: { attribute: 'current-href' },
  };

  declare label: string;
  declare currentHref: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part='nav'] {
        display: flex;
        flex-direction: column;
        block-size: 100%;
      }
      [part='list'] {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: var(--baroni-side-nav-item-gap);
        margin: 0;
        padding: var(--baroni-side-nav-padding);
        overflow-y: auto;
        list-style: none;
      }
      ::slotted([slot='header']),
      ::slotted([slot='footer']) {
        padding: var(--baroni-side-nav-padding);
      }
    `,
  ];

  constructor() {
    super();
    this.label = 'Main';
    this.currentHref = '';
  }

  override updated() {
    if (this.currentHref) for (const i of this.items) i.current = i.href === this.currentHref;
    // A collapsible group that holds the current page opens.
    for (const g of this.querySelectorAll('baroni-side-nav-group')) {
      if (g instanceof BaroniSideNavGroup && g.collapsible && g.items.some((i) => i.current)) g.expanded = true;
    }
  }

  /** Every link, groups included, in order. */
  get items(): BaroniSideNavItem[] {
    return [...this.querySelectorAll('baroni-side-nav-item')].filter((i): i is BaroniSideNavItem => i instanceof BaroniSideNavItem);
  }

  override render() {
    return html`<nav part="nav" aria-label=${this.label}>
      <slot name="header"></slot>
      <div part="list" role="list"><slot @slotchange=${() => this.requestUpdate()}></slot></div>
      <slot name="footer"></slot>
    </nav>`;
  }
}

defineElement('baroni-side-nav', BaroniSideNav);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-side-nav': BaroniSideNav;
  }
}
