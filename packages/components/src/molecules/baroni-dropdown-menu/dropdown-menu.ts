import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { focusTarget, settled, slotted } from '../../shared/overlay.js';
import { BaroniMenuItem } from '../../atoms/baroni-menu-item/menu-item.js';

export type DropdownMenuPlacement = 'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end';

/**
 * `<baroni-dropdown-menu>` opens a list of actions from a button.
 *
 * @summary Menu of actions opened from a trigger button, with full keyboard support. Top layer, CSS anchor positioning.
 *
 * @attr open - Whether the menu is open. Set it to open or close the menu from code.
 * @attr placement - `bottom-start` (default), `bottom`, `bottom-end`, `top-start`, `top` or `top-end`. Flips when there is no room.
 * @attr label - Accessible name of the menu. Defaults to the trigger's name.
 * @attr disabled - The trigger does not open the menu.
 *
 * @slot trigger - The button that opens the menu, such as a `baroni-button`. In a submenu, a `<baroni-menu-item>`.
 * @slot - `<baroni-menu-item>` elements, `<hr>` between groups, and nested `<baroni-dropdown-menu>` elements for submenus
 *   (each with a `<baroni-menu-item slot="trigger">`). A submenu opens to the side with Arrow Right (Arrow Left in
 *   right-to-left pages), Enter, Space, a click or hovering its item; Arrow Left or Escape closes it.
 *
 * @csspart anchor - Wrapper around the trigger; the menu is anchored to it.
 * @csspart menu - The floating list (a `popover` with `role="menu"`).
 *
 * @fires baroni-select - When an item is chosen. `detail: { item, value, checked }` (`checked` only for checkbox and radio items, already updated). Cancelable: `preventDefault()` keeps the menu open and undoes the change. Checkbox items keep the menu open; link items navigate afterwards.
 * @fires baroni-show - After the menu opens.
 * @fires baroni-hide - After the menu closes.
 */
export class BaroniDropdownMenu extends BaroniElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
    label: {},
    disabled: { type: Boolean, reflect: true },
  };

  declare open: boolean;
  declare placement: DropdownMenuPlacement;
  declare label: string;
  declare disabled: boolean;

  #closedAt = -Infinity;
  #target: HTMLElement | null = null;
  #focusOnOpen: 'first' | 'last' | 'none' = 'first';
  #hoverTimer = 0;
  #typed = '';
  #typedAt = 0;
  /** Context menus (baroni-context-menu): where to open, in viewport coordinates. */
  #point = { x: 0, y: 0 };

  /** Set by baroni-context-menu: the trigger slot is a region that opens the menu with a right-click. */
  static contextMode = false;

  get #context(): boolean {
    return (this.constructor as typeof BaroniDropdownMenu).contextMode;
  }

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      [part='anchor'] {
        display: inline-flex;
        anchor-name: --baroni-dropdown-menu-anchor;
      }
      [part='menu'] {
        position: fixed;
        position-anchor: --baroni-dropdown-menu-anchor;
        position-area: block-end span-inline-end;
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
        inset: auto;
        margin: 0;
        margin-block: var(--baroni-menu-offset);
        box-sizing: border-box;
        min-inline-size: 12em;
        min-inline-size: max(12em, anchor-size(inline));
        max-inline-size: calc(100vw - 2 * var(--baroni-menu-viewport-margin));
        max-block-size: calc(100vh - 2 * var(--baroni-menu-viewport-margin));
        overflow: auto;
        padding: var(--baroni-menu-padding);
        border: var(--baroni-menu-border-width) solid var(--baroni-menu-border-default);
        border-radius: var(--baroni-menu-radius);
        background: var(--baroni-menu-background-default);
        box-shadow: var(--baroni-elevation-md);
        font-family: var(--baroni-font-family-sans);
        opacity: 0;
        transition-property: opacity, display, overlay;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-enter);
        transition-behavior: allow-discrete;
      }
      [part='menu']:popover-open {
        opacity: 1;
      }
      @starting-style {
        [part='menu']:popover-open {
          opacity: 0;
        }
      }
      ::slotted(hr) {
        margin-block: var(--baroni-menu-padding);
        margin-inline: 0;
        border: 0;
        border-block-start: var(--baroni-menu-border-width) solid var(--baroni-menu-separator-default);
      }
      /* Submenu: opens beside its item, top edges aligned (the menu padding is pulled back so items line up). */
      :host([data-submenu]) {
        display: block;
      }
      :host([data-submenu]) [part='anchor'] {
        display: block;
      }
      :host([data-submenu]) [part='menu'] {
        position-area: inline-end span-block-end;
        position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;
        margin-block: calc(-1 * (var(--baroni-menu-padding) + var(--baroni-menu-border-width)));
        margin-inline: var(--baroni-menu-padding);
        min-inline-size: 12em;
      }
      :host([placement='bottom']) [part='menu'] {
        position-area: block-end;
      }
      :host([placement='bottom-end']) [part='menu'] {
        position-area: block-end span-inline-start;
      }
      :host([placement='top-start']) [part='menu'] {
        position-area: block-start span-inline-end;
      }
      :host([placement='top']) [part='menu'] {
        position-area: block-start;
      }
      :host([placement='top-end']) [part='menu'] {
        position-area: block-start span-inline-start;
      }
    `,
  ];

  constructor() {
    super();
    this.open = false;
    this.placement = 'bottom-start';
    this.label = '';
    this.disabled = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('keydown', this.#onKeyDown);
    this.addEventListener('click', this.#onClick);
    this.addEventListener('pointermove', this.#onPointerMove);
    this.addEventListener('contextmenu', this.#onContextMenu);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.#onKeyDown);
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('pointermove', this.#onPointerMove);
    this.removeEventListener('contextmenu', this.#onContextMenu);
  }

  get #menu(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="menu"]');
  }

  /** Enabled items, in order, including the trigger items of nested submenus. */
  get #items(): BaroniMenuItem[] {
    return [...this.querySelectorAll<BaroniMenuItem>(':scope > baroni-menu-item:not([slot]), :scope > baroni-dropdown-menu > baroni-menu-item[slot="trigger"]')].filter(
      (i) => !i.disabled,
    );
  }

  /** Submenus directly inside this menu. */
  get #submenus(): BaroniDropdownMenu[] {
    return [...this.querySelectorAll<BaroniDropdownMenu>(':scope > baroni-dropdown-menu')];
  }

  /** The menu this one is nested in, when its trigger is a menu item. */
  get #parentMenu(): BaroniDropdownMenu | null {
    const parent = this.parentElement;
    return parent instanceof BaroniDropdownMenu && slotted(this.renderRoot, 'trigger') instanceof BaroniMenuItem ? parent : null;
  }

  /** Arrow key that opens a submenu: toward the side it opens on. */
  get #openKey(): string {
    return this.matches(':dir(rtl)') ? 'ArrowLeft' : 'ArrowRight';
  }
  get #closeKey(): string {
    return this.matches(':dir(rtl)') ? 'ArrowRight' : 'ArrowLeft';
  }

  /** Closes this menu and every menu it is nested in, then focuses the outermost trigger. */
  #closeChain() {
    const parent = this.#parentMenu;
    this.open = false;
    if (parent) parent.#closeChain();
    else this.#target?.focus();
  }

  /** Opens the menu and focuses its first item. */
  show() {
    this.open = true;
  }

  /** Closes the menu. */
  hide() {
    this.open = false;
  }

  override updated(changed: PropertyValues<this>) {
    if (!changed.has('open')) return;
    const menu = this.#menu;
    if (!menu) return;
    const isOpen = menu.matches(':popover-open');
    if (this.open && !isOpen) {
      menu.showPopover();
      if (this.#context) this.#place(menu);
      const items = this.#items;
      if (this.#focusOnOpen !== 'none') (this.#focusOnOpen === 'last' ? items.at(-1) : items[0])?.focus();
      this.#focusOnOpen = 'first';
      this.dispatchEvent(new CustomEvent('baroni-show', { bubbles: true, composed: true }));
    } else if (!this.open && isOpen) {
      for (const sub of this.#submenus) sub.open = false;
      menu.hidePopover();
    }
    if (!this.#context) this.#target?.setAttribute('aria-expanded', String(this.open));
  }

  /** Context menus: puts the menu at the pointer (or under the focused element), kept inside the viewport. */
  #place(menu: HTMLElement) {
    // The viewport margin, read back from the max-block-size (100vh minus twice the margin) so it follows the token.
    const margin = Math.max(0, (window.innerHeight - parseFloat(getComputedStyle(menu).maxBlockSize)) / 2) || 0;
    const r = menu.getBoundingClientRect();
    let { x, y } = this.#point;
    if (this.matches(':dir(rtl)')) x -= r.width;
    if (x + r.width > window.innerWidth - margin) x = window.innerWidth - margin - r.width;
    if (y + r.height > window.innerHeight - margin) y = Math.max(margin, y - r.height);
    menu.style.left = `${Math.max(margin, x)}px`;
    menu.style.top = `${Math.max(margin, y)}px`;
  }

  /** The focused element, looking inside shadow roots. */
  #deepActive(): HTMLElement | null {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el instanceof HTMLElement && el !== document.body ? el : null;
  }

  #openAt(x: number, y: number) {
    this.#point = { x, y };
    this.#target = this.#deepActive() ?? (slotted(this.renderRoot, 'trigger') as HTMLElement | null);
    if (this.open) {
      const menu = this.#menu;
      if (menu) this.#place(menu);
      this.#items[0]?.focus();
    } else this.open = true;
  }

  #onContextMenu = (e: MouseEvent) => {
    if (!this.#context || this.disabled || !this.#isTrigger(e)) return;
    e.preventDefault();
    const { clientX: x, clientY: y } = e;
    if (e.buttons & 2) {
      // Firefox and Safari on some systems fire contextmenu on mousedown: opening now would let the release of the
      // same button light-dismiss the popover, so open after it.
      window.addEventListener('pointerup', () => setTimeout(() => this.#openAt(x, y)), { once: true, capture: true });
    } else this.#openAt(x, y);
  };

  #onToggle = (e: Event) => {
    if ((e as ToggleEvent).newState !== 'closed') return;
    // Closed by the browser (click outside, Escape) while still open in our state: remember when, so the
    // click on the trigger that caused it does not reopen the panel.
    if (this.open) this.#closedAt = performance.now();
    const active = document.activeElement;
    const hadFocus = active === document.body || (active instanceof Node && this.contains(active) && active !== slotted(this.renderRoot, 'trigger'));
    if (this.open) this.open = false;
    if (hadFocus) this.#target?.focus();
    this.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true }));
  };

  #isTrigger(e: Event) {
    const trigger = slotted(this.renderRoot, 'trigger');
    return !!trigger && e.composedPath().includes(trigger);
  }

  #itemFrom(e: Event): BaroniMenuItem | undefined {
    return e.composedPath().find((n): n is BaroniMenuItem => n instanceof BaroniMenuItem && n.parentElement === this && n.slot !== 'trigger');
  }

  #onClick = (e: MouseEvent) => {
    if (this.#isTrigger(e)) {
      if (this.disabled || this.#context) return;
      if (this.#parentMenu) {
        // A submenu item opens its submenu (it is not an action) and stays open on a second click.
        if (!this.open) this.open = true;
        else this.#items[0]?.focus();
        return;
      }
      if (!this.open && performance.now() - this.#closedAt < 300) return;
      this.open = !this.open;
      return;
    }
    const item = this.#itemFrom(e);
    if (item) this.#choose(item);
  };

  #onPointerMove = (e: PointerEvent) => {
    if (this.#parentMenu && this.#isTrigger(e)) {
      // Hovering a submenu item focuses it and opens the submenu after a short pause, keeping focus on the item.
      e.stopPropagation();
      const trigger = slotted(this.renderRoot, 'trigger') as BaroniMenuItem;
      if (trigger.disabled) return;
      for (const sib of this.#parentMenu.#submenus) if (sib !== this) sib.open = false;
      if (document.activeElement !== trigger) trigger.focus({ preventScroll: true });
      if (!this.open && !this.#hoverTimer) {
        this.#hoverTimer = window.setTimeout(() => {
          this.#hoverTimer = 0;
          if (document.activeElement === trigger && !this.open) {
            this.#focusOnOpen = 'none';
            this.open = true;
          }
        }, 150);
      }
      return;
    }
    const item = this.#itemFrom(e);
    if (item && !item.disabled && document.activeElement !== item) {
      for (const sub of this.#submenus) sub.open = false;
      item.focus({ preventScroll: true });
    }
    if (item && this.#parentMenu) e.stopPropagation();
  };

  #choose(item: BaroniMenuItem) {
    if (item.disabled) return;
    // Checkable items change state first, so baroni-select reports the new state; a canceled event undoes it.
    const before = new Map<BaroniMenuItem, boolean>();
    if (item.type === 'checkbox') {
      before.set(item, item.checked);
      item.checked = !item.checked;
    } else if (item.type === 'radio') {
      const group = [...this.querySelectorAll<BaroniMenuItem>(':scope > baroni-menu-item[type="radio"]')].filter((i) => i.name === item.name);
      for (const i of group) before.set(i, i.checked);
      for (const i of group) i.checked = i === item;
    }
    const ok = this.dispatchEvent(
      new CustomEvent('baroni-select', {
        bubbles: true,
        composed: true,
        cancelable: true,
        detail: { item, value: item.selectedValue, checked: item.type === 'normal' ? undefined : item.checked },
      }),
    );
    if (!ok) {
      for (const [i, c] of before) i.checked = c;
      return;
    }
    // Checkbox items keep the menu open so people can turn several options on or off.
    if (item.type === 'checkbox') return;
    this.#closeChain();
    if (item.href) {
      if (item.target === '_blank') window.open(item.href, '_blank', 'noopener');
      else window.location.assign(item.href);
    }
  }

  #move(to: 'next' | 'prev' | 'first' | 'last') {
    const items = this.#items;
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as BaroniMenuItem);
    const n = items.length;
    const index = to === 'first' ? 0 : to === 'last' ? n - 1 : to === 'next' ? (i + 1) % n : (i - 1 + n) % n;
    items[index].focus();
  }

  #typeahead(key: string) {
    const now = performance.now();
    this.#typed = (now - this.#typedAt > 500 ? '' : this.#typed) + key.toLowerCase();
    this.#typedAt = now;
    const items = this.#items;
    const start = Math.max(0, items.indexOf(document.activeElement as BaroniMenuItem));
    const ordered = [...items.slice(start + (this.#typed.length === 1 ? 1 : 0)), ...items.slice(0, start + (this.#typed.length === 1 ? 1 : 0))];
    ordered.find((it) => (it.textContent ?? '').trim().toLowerCase().startsWith(this.#typed))?.focus();
  }

  #onKeyDown = (e: KeyboardEvent) => {
    if (this.#parentMenu && this.#isTrigger(e)) {
      // The submenu item lives in the parent menu: only the opening keys belong to the submenu.
      if (this.disabled) return;
      if (e.key === this.#openKey || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (this.open) this.#items[0]?.focus();
        else this.open = true;
      }
      return;
    }
    if (this.#parentMenu && this.open) {
      // Keys pressed inside an open submenu stay in it; closing returns to its item in the parent menu.
      if (e.key === 'Tab') {
        this.#closeChain();
        return;
      }
      if (e.key === 'Escape' || e.key === this.#closeKey) {
        e.preventDefault();
        e.stopPropagation();
        this.open = false;
        this.#target?.focus();
        return;
      }
      e.stopPropagation();
    }
    if (this.#isTrigger(e)) {
      if (this.disabled) return;
      if (this.#context) {
        // Keyboard equivalents of a right-click: the Menu key and Shift+F10, opened under the focused element.
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const el = (e.composedPath()[0] as Element) ?? this;
          const r = el.getBoundingClientRect();
          this.#openAt(this.matches(':dir(rtl)') ? r.right : r.left, r.bottom);
        }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.#focusOnOpen = e.key === 'ArrowUp' ? 'last' : 'first';
        if (this.open) this.#move(this.#focusOnOpen);
        else this.open = true;
      }
      return;
    }
    if (!this.open) return;
    const item = this.#itemFrom(e);
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.#move('next');
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.#move('prev');
        break;
      case 'Home':
        e.preventDefault();
        this.#move('first');
        break;
      case 'End':
        e.preventDefault();
        this.#move('last');
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (item) this.#choose(item);
        break;
      case 'Escape':
        e.preventDefault();
        this.open = false;
        this.#target?.focus();
        break;
      case 'Tab':
        this.open = false;
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) this.#typeahead(e.key);
    }
  };

  #onTriggerSlot = async () => {
    const host = slotted(this.renderRoot, 'trigger');
    await settled(host);
    const target = focusTarget(host);
    if (this.#target && this.#target !== target) {
      this.#target.removeAttribute('aria-expanded');
      this.#target.removeAttribute('aria-haspopup');
    }
    if (this.#context) {
      // A context menu's trigger is a region, not a button: no aria-haspopup or aria-expanded on it.
      this.requestUpdate();
      return;
    }
    this.#target = target;
    const nested = host instanceof BaroniMenuItem && this.parentElement instanceof BaroniDropdownMenu;
    this.toggleAttribute('data-submenu', nested);
    if (host instanceof BaroniMenuItem) host.submenu = nested;
    target?.setAttribute('aria-haspopup', 'menu');
    target?.setAttribute('aria-expanded', String(this.open));
    this.requestUpdate();
  };

  #menuLabel() {
    if (this.label) return this.label;
    if (this.#context) return nothing;
    const t = this.#target;
    return t?.getAttribute('aria-label') || (slotted(this.renderRoot, 'trigger')?.textContent ?? '').trim() || nothing;
  }

  override render() {
    return html`<span part="anchor"><slot name="trigger" @slotchange=${this.#onTriggerSlot}></slot></span
      ><div part="menu" popover="auto" role="menu" aria-label=${this.#menuLabel()} @toggle=${this.#onToggle}><slot></slot></div>`;
  }
}

defineElement('baroni-dropdown-menu', BaroniDropdownMenu);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-dropdown-menu': BaroniDropdownMenu;
  }
}
