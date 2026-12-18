import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniTab } from '../../atoms/baroni-tab/tab.js';
import { BaroniTabPanel } from '../../atoms/baroni-tab-panel/tab-panel.js';

/**
 * `<baroni-tabs>` switches between panels of related content in the same place, one at a time.
 *
 * @summary Tab list with keyboard support (arrows, Home, End) that shows one baroni-tab-panel at a time.
 *
 * @attr value - Name of the selected panel. Reflects. Default: the first tab that is not disabled.
 * @attr label - Accessible name of the tab list. Set it when the page has more than one tab list.
 * @attr activation - `auto` (default): arrow keys select the tab they move to. `manual`: arrows only move focus; Enter or Space selects.
 *
 * @slot - `baroni-tab` and `baroni-tab-panel` elements. Tabs move to the list on their own.
 * @slot nav - The tabs (set automatically on each `baroni-tab`).
 *
 * @csspart tablist - The tab list (role=tablist), scrolls sideways when the tabs don't fit.
 * @csspart panels - Wrapper of the panels.
 *
 * @fires baroni-change - After the user selects another tab. `detail: { value }`.
 */
export class BaroniTabs extends BaroniElement {
  static override properties = {
    value: { reflect: true },
    label: {},
    activation: { reflect: true },
  };

  declare value: string;
  declare label: string;
  declare activation: 'auto' | 'manual';

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part='tablist'] {
        display: flex;
        gap: var(--baroni-tabs-gap);
        overflow-x: auto;
        scrollbar-width: none;
        border-block-end: var(--baroni-tabs-border-width) solid var(--baroni-tabs-border-default);
      }
    `,
  ];

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.activation = 'auto';
  }

  // Re-sync when a tab's panel or disabled state, or a panel's name, changes after the first render.
  #observer = new MutationObserver(() => this.#sync());

  override connectedCallback() {
    super.connectedCallback();
    this.#observer.observe(this, { subtree: true, attributes: true, attributeFilter: ['panel', 'disabled', 'name'] });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }

  get tabs(): BaroniTab[] {
    return [...this.children].filter((c): c is BaroniTab => c instanceof BaroniTab);
  }

  get panels(): BaroniTabPanel[] {
    return [...this.children].filter((c): c is BaroniTabPanel => c instanceof BaroniTabPanel);
  }

  #enabled() {
    return this.tabs.filter((t) => !t.disabled);
  }

  #sync() {
    const tabs = this.tabs;
    for (const t of tabs) if (t.slot !== 'nav') t.slot = 'nav';
    const enabled = this.#enabled();
    if (!tabs.some((t) => t.panel === this.value && !t.disabled)) this.value = enabled[0]?.panel ?? '';
    const panels = this.panels;
    for (const t of tabs) {
      const sel = t.panel === this.value;
      t.selected = sel;
      t.tabIndex = sel ? 0 : -1;
      const p = panels.find((x) => x.name === t.panel);
      if (p) {
        t.setAttribute('aria-controls', p.id);
        p.setAttribute('aria-labelledby', t.id);
      }
    }
    for (const p of panels) p.active = p.name === this.value;
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('value')) this.#sync();
  }

  #select(tab: BaroniTab, emit: boolean) {
    if (tab.disabled || tab.panel === this.value) return;
    this.value = tab.panel;
    if (emit) this.dispatchEvent(new CustomEvent('baroni-change', { bubbles: true, composed: true, detail: { value: this.value } }));
  }

  #onClick = (e: MouseEvent) => {
    const tab = (e.target as Element).closest('baroni-tab');
    if (!(tab instanceof BaroniTab) || tab.parentElement !== this) return;
    if (tab.disabled) return;
    this.#select(tab, true);
    tab.focus();
  };

  #onKeyDown = (e: KeyboardEvent) => {
    const tab = (e.target as Element).closest('baroni-tab');
    if (!(tab instanceof BaroniTab) || tab.parentElement !== this) return;
    const enabled = this.#enabled();
    const i = enabled.indexOf(tab);
    const rtl = getComputedStyle(this).direction === 'rtl';
    let next: BaroniTab | undefined;
    switch (e.key) {
      case 'ArrowRight':
        next = enabled[(i + (rtl ? -1 : 1) + enabled.length) % enabled.length];
        break;
      case 'ArrowLeft':
        next = enabled[(i + (rtl ? 1 : -1) + enabled.length) % enabled.length];
        break;
      case 'Home':
        next = enabled[0];
        break;
      case 'End':
        next = enabled[enabled.length - 1];
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        this.#select(tab, true);
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!next) return;
    next.focus();
    next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (this.activation === 'auto') this.#select(next, true);
  };

  override render() {
    return html`<div part="tablist" role="tablist" aria-label=${this.label || nothing} @click=${this.#onClick} @keydown=${this.#onKeyDown}>
        <slot name="nav" @slotchange=${() => this.#sync()}></slot>
      </div>
      <div part="panels"><slot @slotchange=${() => this.#sync()}></slot></div>`;
  }
}

defineElement('baroni-tabs', BaroniTabs);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tabs': BaroniTabs;
  }
}
