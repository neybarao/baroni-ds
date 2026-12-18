import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { focusTarget, settled, slotted } from '../../shared/overlay.js';

export type PopoverPlacement = 'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end';

/**
 * `<baroni-popover>` opens a floating panel next to its trigger when the trigger is clicked.
 *
 * @summary Floating panel anchored to a trigger. Closes on Escape and on a click outside. Top layer, CSS anchor positioning.
 *
 * @attr open - Whether the panel is open. Set it to open or close the panel from code.
 * @attr placement - `bottom-start` (default), `bottom`, `bottom-end`, `top-start`, `top` or `top-end`. Flips when there is no room.
 * @attr label - Accessible name of the panel, which is exposed as a non-modal dialog. Always set it.
 * @attr disabled - The trigger does not open the panel.
 *
 * @slot trigger - The element that opens the panel: one button, such as a `baroni-button`.
 * @slot - Panel content.
 *
 * @csspart anchor - Wrapper around the trigger; the panel is anchored to it.
 * @csspart panel - The floating panel (a `popover` in the top layer).
 *
 * @fires baroni-show - After the panel opens.
 * @fires baroni-hide - After the panel closes.
 */
export class BaroniPopover extends BaroniElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { reflect: true },
    label: {},
    disabled: { type: Boolean, reflect: true },
  };

  declare open: boolean;
  declare placement: PopoverPlacement;
  declare label: string;
  declare disabled: boolean;

  #closedAt = -Infinity;
  #target: HTMLElement | null = null;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      [part='anchor'] {
        display: inline-flex;
        anchor-name: --baroni-popover-anchor;
      }
      [part='panel'] {
        position: fixed;
        position-anchor: --baroni-popover-anchor;
        position-area: block-end span-inline-end;
        position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
        inset: auto;
        margin: 0;
        margin-block: var(--baroni-popover-offset);
        box-sizing: border-box;
        max-inline-size: calc(100vw - 2 * var(--baroni-popover-viewport-margin));
        max-block-size: calc(100vh - 2 * var(--baroni-popover-viewport-margin));
        overflow: auto;
        padding: var(--baroni-popover-padding);
        border: var(--baroni-popover-border-width) solid var(--baroni-popover-border-default);
        border-radius: var(--baroni-popover-radius);
        background: var(--baroni-popover-background-default);
        color: var(--baroni-popover-text-default);
        box-shadow: var(--baroni-elevation-md);
        font-family: var(--baroni-font-family-sans);
        font-size: var(--baroni-popover-font-size);
        line-height: var(--baroni-popover-line-height);
        opacity: 0;
        transition-property: opacity, display, overlay;
        transition-duration: var(--baroni-motion-duration-md);
        transition-timing-function: var(--baroni-motion-easing-enter);
        transition-behavior: allow-discrete;
      }
      [part='panel']:popover-open {
        opacity: 1;
      }
      @starting-style {
        [part='panel']:popover-open {
          opacity: 0;
        }
      }
      [part='panel']:focus-visible {
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      :host([placement='bottom']) [part='panel'] {
        position-area: block-end;
      }
      :host([placement='bottom-end']) [part='panel'] {
        position-area: block-end span-inline-start;
      }
      :host([placement='top-start']) [part='panel'] {
        position-area: block-start span-inline-end;
      }
      :host([placement='top']) [part='panel'] {
        position-area: block-start;
      }
      :host([placement='top-end']) [part='panel'] {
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

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#target?.removeAttribute('aria-expanded');
  }

  get #panel(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="panel"]');
  }

  /** Opens the panel. */
  show() {
    this.open = true;
  }

  /** Closes the panel. */
  hide() {
    this.open = false;
  }

  /** Opens the panel if closed, closes it if open. */
  toggle() {
    this.open = !this.open;
  }

  override updated(changed: PropertyValues<this>) {
    if (!changed.has('open')) return;
    const panel = this.#panel;
    if (!panel) return;
    const isOpen = panel.matches(':popover-open');
    if (this.open && !isOpen) {
      panel.showPopover();
      this.#focusInside();
      this.dispatchEvent(new CustomEvent('baroni-show', { bubbles: true, composed: true }));
    } else if (!this.open && isOpen) {
      panel.hidePopover();
    }
    this.#target?.setAttribute('aria-expanded', String(this.open));
  }

  /** Moves focus to the first element with `autofocus` in the panel, or to the panel itself. */
  #focusInside() {
    const panel = this.#panel!;
    const auto = this.querySelector<HTMLElement>(':scope > :not([slot="trigger"]) [autofocus], :scope > [autofocus]:not([slot="trigger"])');
    (auto ? focusTarget(auto) ?? auto : panel).focus();
  }

  /** The panel closed itself (Escape, click outside) or was closed from code. */
  #onToggle = (e: Event) => {
    const { newState } = e as ToggleEvent;
    if (newState !== 'closed') return;
    // Closed by the browser (click outside, Escape) while still open in our state: remember when, so the
    // click on the trigger that caused it does not reopen the panel.
    if (this.open) this.#closedAt = performance.now();
    const panel = this.#panel!;
    const hadFocus = this.matches(':focus-within') && (panel.matches(':focus-within') || this.shadowRoot?.activeElement === panel);
    if (this.open) this.open = false;
    if (hadFocus || document.activeElement === document.body) this.#target?.focus();
    this.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true }));
  };

  #onTriggerClick = () => {
    if (this.disabled) return;
    // A click on the trigger while open first light-dismisses the panel; do not reopen it in the same click.
    if (!this.open && performance.now() - this.#closedAt < 300) return;
    this.toggle();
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
    target?.setAttribute('aria-haspopup', 'dialog');
    target?.setAttribute('aria-expanded', String(this.open));
  };

  override render() {
    return html`<span part="anchor" @click=${this.#onTriggerClick}><slot name="trigger" @slotchange=${this.#onTriggerSlot}></slot></span
      ><div part="panel" popover="auto" role="dialog" aria-label=${this.label || nothing} tabindex="-1" @toggle=${this.#onToggle}>
        <slot></slot>
      </div>`;
  }
}

defineElement('baroni-popover', BaroniPopover);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-popover': BaroniPopover;
  }
}
