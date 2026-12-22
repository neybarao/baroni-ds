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
 * @slot trigger - The button that opens the menu, such as a `baroni-button`.
 * @slot - `<baroni-menu-item>` elements, and `<hr>` between groups.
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
  #focusOnOpen: 'first' | 'last' = 'first';
  #typed = '';
  #typedAt = 0;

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
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.#onKeyDown);
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('pointermove', this.#onPointerMove);
  }

  get #menu(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="menu"]');
  }

  /** Enabled items, in order. */
  get #items(): BaroniMenuItem[] {
    return [...this.querySelectorAll<BaroniMenuItem>(':scope > baroni-menu-item')].filter((i) => !i.disabled);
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
      const items = this.#items;
      (this.#focusOnOpen === 'last' ? items.at(-1) : items[0])?.focus();
      this.#focusOnOpen = 'first';
      this.dispatchEvent(new CustomEvent('baroni-show', { bubbles: true, composed: true }));
    } else if (!this.open && isOpen) {
      menu.hidePopover();
    }
    this.#target?.setAttribute('aria-expanded', String(this.open));
  }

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
    return e.composedPath().find((n): n is BaroniMenuItem => n instanceof BaroniMenuItem && n.parentElement === this);
  }

  #onClick = (e: MouseEvent) => {
    if (this.#isTrigger(e)) {
      if (this.disabled) return;
      if (!this.open && performance.now() - this.#closedAt < 300) return;
      this.open = !this.open;
      return;
    }
    const item = this.#itemFrom(e);
    if (item) this.#choose(item);
  };

  #onPointerMove = (e: PointerEvent) => {
    const item = this.#itemFrom(e);
    if (item && !item.disabled && document.activeElement !== item) item.focus({ preventScroll: true });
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
    this.open = false;
    this.#target?.focus();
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
    if (this.#isTrigger(e)) {
      if (this.disabled) return;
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
    this.#target = target;
    target?.setAttribute('aria-haspopup', 'menu');
    target?.setAttribute('aria-expanded', String(this.open));
    this.requestUpdate();
  };

  #menuLabel() {
    if (this.label) return this.label;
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
