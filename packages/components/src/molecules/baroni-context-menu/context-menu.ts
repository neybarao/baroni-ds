import { css } from 'lit';
import { defineElement } from '../../shared/baroni-element.js';
import { BaroniDropdownMenu } from '../baroni-dropdown-menu/dropdown-menu.js';

/**
 * `<baroni-context-menu>` opens a menu of actions with a right-click (or the Menu key, or Shift+F10) on a region.
 *
 * @summary Context menu: right-click, the Menu key or Shift+F10 on a region opens a menu of actions at the pointer. Same items and keyboard as baroni-dropdown-menu.
 *
 * @attr open - Whether the menu is open. Set it to close the menu from code.
 * @attr label - Accessible name of the menu, such as "File actions" (translate it).
 * @attr disabled - The region keeps the browser's own context menu.
 *
 * @slot trigger - The region that opens the menu, such as a card, a table row or a canvas. Make it, or something inside it, focusable so keyboard users can open the menu.
 * @slot - `<baroni-menu-item>` elements, `<hr>` between groups, and nested `<baroni-dropdown-menu>` elements for submenus.
 *
 * @csspart anchor - Wrapper around the region.
 * @csspart menu - The floating list (a `popover` with `role="menu"`), placed at the pointer.
 *
 * @fires baroni-select - When an item is chosen. `detail: { item, value, checked }`. Cancelable: `preventDefault()` keeps the menu open.
 * @fires baroni-show - After the menu opens.
 * @fires baroni-hide - After the menu closes.
 */
export class BaroniContextMenu extends BaroniDropdownMenu {
  static override contextMode = true;

  static override styles = [
    ...BaroniDropdownMenu.styles,
    css`
      :host {
        display: block;
      }
      [part='anchor'] {
        display: block;
        anchor-name: none;
      }
      [part='menu'] {
        position-anchor: auto;
        position-area: none;
        position-try-fallbacks: none;
        margin: var(--baroni-space-none);
        min-inline-size: 12em;
      }
    `,
  ];
}

defineElement('baroni-context-menu', BaroniContextMenu);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-context-menu': BaroniContextMenu;
  }
}
