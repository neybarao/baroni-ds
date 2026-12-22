import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

/**
 * `<baroni-app-header>` is the top bar of an app: brand, main navigation links and actions.
 *
 * @summary App top bar (banner landmark): brand, navigation links with the current page, actions, optional menu button for small screens.
 *
 * @attr nav-label - Accessible name of the navigation landmark around the links. Default "Main" (translate it; give each navigation landmark its own).
 * @attr sticky - The bar stays at the top of the screen while the page scrolls.
 * @attr menu-button - Shows a menu button at the start that fires `baroni-menu-toggle` (open your side navigation in a drawer). Below 48em wide the links are hidden and only the menu button shows.
 * @attr menu-label - Accessible name of the menu button. Default "Menu" (translate it).
 * @attr menu-expanded - Whether the menu the button opens is open (aria-expanded). The button toggles it; set it back when the drawer closes.
 *
 * @slot brand - Logo or product name, usually a link to the home page.
 * @slot - Navigation links: plain `<a>` elements. Mark the current page with `aria-current="page"`.
 * @slot actions - Actions at the end, such as a search button, notifications and the account menu.
 *
 * @csspart header - The `<header>` (banner landmark).
 * @csspart menu-button - The menu button.
 * @csspart brand - Wrapper of the brand slot.
 * @csspart nav - The `<nav>` around the links.
 * @csspart actions - Wrapper of the actions slot.
 *
 * @fires baroni-menu-toggle - The menu button was pressed. `detail: { expanded }` (the new state).
 */
export class BaroniAppHeader extends BaroniElement {
  static override properties = {
    navLabel: { attribute: 'nav-label' },
    sticky: { type: Boolean, reflect: true },
    menuButton: { type: Boolean, reflect: true, attribute: 'menu-button' },
    menuLabel: { attribute: 'menu-label' },
    menuExpanded: { type: Boolean, reflect: true, attribute: 'menu-expanded' },
    hasLinks: { state: true },
  };

  declare navLabel: string;
  declare sticky: boolean;
  declare menuButton: boolean;
  declare menuLabel: string;
  declare menuExpanded: boolean;
  declare hasLinks: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        font-family: var(--baroni-font-family-sans);
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: var(--baroni-space-none);
        z-index: var(--baroni-app-header-z-index);
      }
      [part='header'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-app-header-gap);
        min-block-size: var(--baroni-app-header-row-height);
        padding-block: var(--baroni-app-header-padding-block);
        padding-inline: var(--baroni-app-header-padding-inline);
        background: var(--baroni-app-header-background-default);
        border-block-end: var(--baroni-app-header-border-width) solid var(--baroni-app-header-border-default);
      }
      [part='brand'],
      [part='actions'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-space-xs);
        flex: none;
      }
      [part='actions'] {
        margin-inline-start: auto;
      }
      [part='nav'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-app-header-link-gap);
        flex: 1 1 auto;
        min-inline-size: 0;
        overflow-x: auto;
        scrollbar-width: none;
        /* Room for the focus ring and the current-page bar inside the scroll box. */
        padding: var(--baroni-focus-ring-width);
      }
      [part='nav'][hidden] {
        display: none;
      }
      ::slotted(a) {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex: none;
        min-block-size: var(--baroni-app-header-link-height);
        padding-inline: var(--baroni-app-header-link-padding-inline);
        border-radius: var(--baroni-app-header-link-radius);
        background: var(--baroni-app-header-link-background-default);
        color: var(--baroni-app-header-link-text-default);
        font-size: var(--baroni-app-header-link-font-size);
        line-height: var(--baroni-app-header-link-line-height);
        text-decoration: none;
        white-space: nowrap;
        transition: background-color var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      ::slotted(a:hover) {
        background: var(--baroni-app-header-link-background-hover);
        color: var(--baroni-app-header-link-text-hover);
      }
      ::slotted(a:focus-visible) {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(var(--baroni-focus-ring-width) * -1);
      }
      ::slotted(a[aria-current='page']) {
        background: var(--baroni-app-header-link-background-current);
        color: var(--baroni-app-header-link-text-current);
        font-weight: var(--baroni-app-header-link-current-font-weight);
        /* The current page also has a bar under it, so it does not rely on color. */
        box-shadow: inset 0 calc(var(--baroni-app-header-link-indicator-width) * -1) 0 var(--baroni-app-header-link-indicator-current);
      }
      /* Native button (so aria-expanded is on the focusable element), styled like a ghost icon-only baroni-button. */
      [part='menu-button'] {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        inline-size: var(--baroni-button-height-md);
        block-size: var(--baroni-button-height-md);
        margin-inline-start: calc(var(--baroni-space-xs) * -1);
        border-radius: var(--baroni-button-radius);
        background: var(--baroni-button-ghost-background-default);
        color: var(--baroni-button-ghost-text-default);
        font-size: var(--baroni-button-icon-size-md);
        cursor: pointer;
        --baroni-icon-color: currentColor;
      }
      [part='menu-button']:hover {
        background: var(--baroni-button-ghost-background-hover);
        color: var(--baroni-button-ghost-text-hover);
      }
      [part='menu-button']:active {
        background: var(--baroni-button-ghost-background-active);
        color: var(--baroni-button-ghost-text-active);
      }
      [part='menu-button']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      /* Small screens: the menu button replaces the links (48em = the md breakpoint at the default font size). */
      @container (min-width: 48em) {
        [part='menu-button'] {
          display: none;
        }
      }
      @container (max-width: 47.99em) {
        :host([menu-button]) [part='nav'] {
          display: none;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.navLabel = 'Main';
    this.sticky = false;
    this.menuButton = false;
    this.menuLabel = 'Menu';
    this.menuExpanded = false;
    this.hasLinks = false;
  }

  #toggle = () => {
    this.menuExpanded = !this.menuExpanded;
    this.dispatchEvent(new CustomEvent('baroni-menu-toggle', { bubbles: true, composed: true, detail: { expanded: this.menuExpanded } }));
  };

  #slotChange(e: Event) {
    this.hasLinks = (e.target as HTMLSlotElement).assignedElements({ flatten: true }).length > 0;
  }

  override render() {
    return html`<header part="header">
      ${this.menuButton
        ? html`<button part="menu-button" type="button" aria-label=${this.menuLabel} aria-expanded=${String(this.menuExpanded)} @click=${this.#toggle}>
            <baroni-icon name="menu" aria-hidden="true"></baroni-icon>
          </button>`
        : nothing}
      <div part="brand"><slot name="brand"></slot></div>
      <nav part="nav" aria-label=${this.navLabel} ?hidden=${!this.hasLinks}><slot @slotchange=${this.#slotChange}></slot></nav>
      <div part="actions"><slot name="actions"></slot></div>
    </header>`;
  }
}

defineElement('baroni-app-header', BaroniAppHeader);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-app-header': BaroniAppHeader;
  }
}
