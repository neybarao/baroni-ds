import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-command-item/command-item.js';
import '../../molecules/baroni-command-group/command-group.js';
import '../baroni-modal/modal.js';
import type { BaroniCommandItem } from '../../atoms/baroni-command-item/command-item.js';

/**
 * `<baroni-command-menu>` is a search box over a list of actions, in a modal dialog: "go to", "create", "switch theme".
 *
 * @summary Command menu (command palette): a modal dialog with a search field (combobox) that filters a list of actions (listbox).
 *
 * @attr open - Whether the menu is open. Set it to open or close the menu from code.
 * @attr label - Accessible name of the dialog, the search field and the list. Default "Command menu" (translate it).
 * @attr placeholder - Placeholder of the search field. Default "Type a command or search…" (translate it).
 * @attr empty-text - Message shown when nothing matches. Default "No results" (translate it).
 * @attr shortcut - Letter that opens and closes the menu with Ctrl (⌘ on Mac), such as `k`. Empty (default) adds no shortcut.
 * @attr no-filter - The menu does not filter its items: listen to `baroni-input` and replace the items yourself (server search).
 *
 * @slot - baroni-command-item and baroni-command-group elements.
 *
 * @csspart dialog - The modal dialog.
 * @csspart search - The row with the search icon and the field.
 * @csspart input - The search field.
 * @csspart list - The list of items. It scrolls when tall.
 * @csspart empty - The message shown when nothing matches.
 *
 * @fires baroni-input - The search text changed. `detail: { query }`.
 * @fires baroni-select - An item was chosen with Enter or a click. `detail: { value, item }`. Cancelable: preventDefault keeps the menu open and skips `href`.
 * @fires baroni-request-close - Before the menu closes from Escape or the backdrop. `detail: { source }`. Cancelable.
 * @fires baroni-show - After the menu opens.
 * @fires baroni-hide - After the menu closes.
 */
export class BaroniCommandMenu extends BaroniElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    label: {},
    placeholder: {},
    emptyText: { attribute: 'empty-text' },
    shortcut: {},
    noFilter: { type: Boolean, reflect: true, attribute: 'no-filter' },
    empty: { state: true },
  };

  declare open: boolean;
  declare label: string;
  declare placeholder: string;
  declare emptyText: string;
  declare shortcut: string;
  declare noFilter: boolean;
  declare empty: boolean;

  #active: BaroniCommandItem | null = null;
  #observer = new MutationObserver(() => this.#filter(false));

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: contents;
      }
      baroni-modal::part(dialog) {
        /* Sit high on the screen so the list grows downward without moving the field. */
        margin-block: 12dvh auto;
      }
      baroni-modal::part(body) {
        display: flex;
        flex-direction: column;
        padding: var(--baroni-space-none);
        overflow: hidden;
      }
      [part='search'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-command-menu-item-gap);
        min-block-size: var(--baroni-command-menu-input-height);
        padding-inline: var(--baroni-command-menu-input-padding-inline);
        border-block-end: var(--baroni-command-menu-border-width) solid var(--baroni-command-menu-border-default);
        --baroni-icon-color: var(--baroni-command-menu-icon-default);
        font-size: var(--baroni-command-menu-icon-size);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 0;
        margin: var(--baroni-space-none);
        padding: var(--baroni-space-none);
        border: none;
        background: none;
        outline: none;
        color: var(--baroni-command-menu-text-default);
        font-family: inherit;
        font-size: var(--baroni-command-menu-input-font-size);
        line-height: var(--baroni-command-menu-input-line-height);
      }
      [part='input']::placeholder {
        color: var(--baroni-command-menu-text-placeholder);
        opacity: 1;
      }
      [part='input']::-webkit-search-cancel-button {
        display: none;
      }
      [part='list'] {
        /* At most about nine rows, and never taller than half the screen. */
        max-block-size: min(22em, 50dvh);
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: var(--baroni-command-menu-list-padding);
      }
      [part='list'][hidden],
      [part='empty'][hidden] {
        display: none;
      }
      [part='empty'] {
        padding: var(--baroni-command-menu-empty-padding);
        text-align: center;
        color: var(--baroni-command-menu-text-empty);
        font-size: var(--baroni-command-menu-font-size);
        line-height: var(--baroni-command-menu-line-height);
      }
    `,
  ];

  constructor() {
    super();
    this.open = false;
    this.label = 'Command menu';
    this.placeholder = 'Type a command or search…';
    this.emptyText = 'No results';
    this.shortcut = '';
    this.noFilter = false;
    this.empty = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.#onShortcut);
    this.#observer.observe(this, { childList: true, subtree: true });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.#onShortcut);
    this.#observer.disconnect();
  }

  get #input(): HTMLInputElement | null {
    return this.renderRoot.querySelector('input');
  }

  /** Every item, in groups or not. */
  get items(): BaroniCommandItem[] {
    return [...this.querySelectorAll('baroni-command-item')];
  }

  /** The search text. */
  get query(): string {
    return this.#input?.value ?? '';
  }

  set query(value: string) {
    const input = this.#input;
    if (input) input.value = value;
    this.#filter(true);
  }

  /** Opens the menu. */
  show() {
    this.open = true;
  }

  /** Closes the menu. */
  hide() {
    this.open = false;
  }

  get #visible(): BaroniCommandItem[] {
    return this.items.filter((i) => !i.hidden && !i.disabled);
  }

  #onShortcut = (e: KeyboardEvent) => {
    if (!this.shortcut || e.altKey || e.shiftKey || !(e.metaKey || e.ctrlKey)) return;
    if (e.key.toLowerCase() !== this.shortcut.toLowerCase()) return;
    e.preventDefault();
    this.open = !this.open;
  };

  #filter(resetActive: boolean) {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
    for (const item of this.items) {
      if (this.noFilter) {
        item.hidden = false;
        continue;
      }
      const text = item.searchText;
      item.hidden = !words.every((w) => text.includes(w));
    }
    for (const group of this.querySelectorAll('baroni-command-group')) {
      group.hidden = !group.items.some((i) => !i.hidden);
    }
    this.empty = !this.items.some((i) => !i.hidden);
    const visible = this.#visible;
    if (resetActive || !this.#active || !visible.includes(this.#active)) this.#setActive(visible[0] ?? null);
  }

  #setActive(item: BaroniCommandItem | null, scroll = true) {
    if (this.#active && this.#active !== item) this.#active.active = false;
    this.#active = item;
    const input = this.#input;
    if (item) {
      item.active = true;
      if (scroll) item.scrollIntoView?.({ block: 'nearest' });
    }
    if (input) (input as HTMLInputElement & { ariaActiveDescendantElement: Element | null }).ariaActiveDescendantElement = item;
  }

  #move(step: number) {
    const visible = this.#visible;
    if (!visible.length) return;
    const i = this.#active ? visible.indexOf(this.#active) : -1;
    const next = i < 0 ? (step > 0 ? 0 : visible.length - 1) : (i + step + visible.length) % visible.length;
    this.#setActive(visible[next]);
  }

  #select(item: BaroniCommandItem) {
    if (item.disabled) return;
    const ok = this.dispatchEvent(
      new CustomEvent('baroni-select', { bubbles: true, composed: true, cancelable: true, detail: { value: item.selectValue, item } }),
    );
    if (!ok) return;
    this.open = false;
    if (item.href) window.location.assign(item.href);
  }

  #onKeyDown = (e: KeyboardEvent) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.#move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.#move(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (this.#active) this.#select(this.#active);
    }
  };

  #onInput = () => {
    this.dispatchEvent(new CustomEvent('baroni-input', { bubbles: true, composed: true, detail: { query: this.query } }));
    this.#filter(true);
  };

  #itemFrom(e: Event): BaroniCommandItem | null {
    return (e.composedPath().find((n) => (n as Element).localName === 'baroni-command-item') as BaroniCommandItem) ?? null;
  }

  #onPointerMove = (e: PointerEvent) => {
    const item = this.#itemFrom(e);
    if (item && !item.disabled && item !== this.#active) this.#setActive(item, false);
  };

  #onClick = (e: MouseEvent) => {
    const item = this.#itemFrom(e);
    if (item) this.#select(item);
  };

  override updated(changed: PropertyValues<this>) {
    if (changed.has('open') && this.open) {
      const input = this.#input;
      if (input) input.value = '';
      this.#filter(true);
      // The inner modal calls showModal() in its own update, after this one: focus once it is open.
      const modal = this.renderRoot.querySelector<HTMLElement & { updateComplete: Promise<boolean> }>('baroni-modal');
      void (modal?.updateComplete ?? Promise.resolve(true)).then(() => {
        if (this.open) input?.focus();
      });
    }
  }

  #onHide = () => {
    this.open = false;
  };

  override render() {
    return html`<baroni-modal
      exportparts="dialog"
      label=${this.label}
      hide-close
      ?open=${this.open}
      @baroni-hide=${this.#onHide}
    >
      <div part="search">
        <baroni-icon name="search" aria-hidden="true"></baroni-icon>
        <input
          part="input"
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls="list"
          aria-autocomplete="list"
          aria-label=${this.label}
          placeholder=${this.placeholder}
          autocomplete="off"
          spellcheck="false"
          autofocus
          @input=${this.#onInput}
          @keydown=${this.#onKeyDown}
        />
      </div>
      <div
        part="list"
        id="list"
        role="listbox"
        aria-label=${this.label}
        ?hidden=${this.empty}
        @pointermove=${this.#onPointerMove}
        @mousedown=${(e: MouseEvent) => e.preventDefault()}
        @click=${this.#onClick}
      >
        <slot @slotchange=${() => this.#filter(false)}></slot>
      </div>
      <div part="empty" role="status" ?hidden=${!this.empty}>${this.empty ? this.emptyText : ''}</div>
    </baroni-modal>`;
  }
}

defineElement('baroni-command-menu', BaroniCommandMenu);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-command-menu': BaroniCommandMenu;
  }
}
