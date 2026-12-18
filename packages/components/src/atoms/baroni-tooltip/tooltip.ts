import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';

export type TooltipPlacement = 'top' | 'bottom' | 'start' | 'end';

const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
let count = 0;

/** Reads a duration custom property ("500ms", "0.5s", "0s") as milliseconds. */
function ms(el: Element, name: string): number {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(v);
  if (Number.isNaN(n)) return 0;
  return v.endsWith('ms') ? n : n * 1000;
}

/**
 * `<baroni-tooltip>` shows a short text hint when its trigger is hovered or focused.
 *
 * @summary Short hint on hover and keyboard focus, positioned with CSS anchor positioning in the top layer.
 *
 * @attr content - Tooltip text. Copied into a light-DOM `<span slot="content">`, which describes the trigger to screen readers.
 * @attr placement - `top` (default), `bottom`, `start` or `end`. Flips to the opposite side when there is no room.
 * @attr disabled - Never shows the tooltip.
 *
 * @slot - The trigger: one focusable element, such as a `baroni-button` or a native `<button>`.
 * @slot content - Rich tooltip text (replaces `content`). Keep it short and with no interactive content.
 *
 * @csspart anchor - Wrapper around the trigger; the tooltip is anchored to it.
 * @csspart tooltip - The tooltip bubble (a `popover` in the top layer).
 *
 * @fires baroni-show - After the tooltip opens.
 * @fires baroni-hide - After the tooltip closes.
 */
export class BaroniTooltip extends BaroniElement {
  static override properties = {
    content: {},
    placement: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
  };

  declare content: string;
  declare placement: TooltipPlacement;
  declare disabled: boolean;
  /** Read-only: true while the tooltip is visible. */
  declare open: boolean;

  readonly #id = `baroni-tooltip-${++count}`;
  #showTimer = 0;
  #hideTimer = 0;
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
        anchor-name: --baroni-tooltip-anchor;
      }
      [part='tooltip'] {
        position: fixed;
        position-anchor: --baroni-tooltip-anchor;
        position-area: block-start;
        position-try-fallbacks: flip-block;
        inset: auto;
        margin: 0;
        margin-block-end: var(--baroni-tooltip-offset);
        max-inline-size: 20em;
        inline-size: max-content;
        padding-block: var(--baroni-tooltip-padding-block);
        padding-inline: var(--baroni-tooltip-padding-inline);
        border: 0;
        border-radius: var(--baroni-tooltip-radius);
        background: var(--baroni-tooltip-background-default);
        color: var(--baroni-tooltip-text-default);
        box-shadow: var(--baroni-elevation-sm);
        font-family: var(--baroni-font-family-sans);
        font-size: var(--baroni-tooltip-font-size);
        line-height: var(--baroni-tooltip-line-height);
        font-weight: var(--baroni-tooltip-font-weight);
        text-align: start;
        overflow-wrap: break-word;
        opacity: 0;
        transition-property: opacity, display, overlay;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-enter);
        transition-behavior: allow-discrete;
      }
      [part='tooltip']:popover-open {
        opacity: 1;
      }
      @starting-style {
        [part='tooltip']:popover-open {
          opacity: 0;
        }
      }
      :host([placement='bottom']) [part='tooltip'] {
        position-area: block-end;
        margin-block-end: 0;
        margin-block-start: var(--baroni-tooltip-offset);
      }
      :host([placement='start']) [part='tooltip'] {
        position-area: inline-start;
        position-try-fallbacks: flip-inline;
        margin-block-end: 0;
        margin-inline-end: var(--baroni-tooltip-offset);
      }
      :host([placement='end']) [part='tooltip'] {
        position-area: inline-end;
        position-try-fallbacks: flip-inline;
        margin-block-end: 0;
        margin-inline-start: var(--baroni-tooltip-offset);
      }
    `,
  ];

  constructor() {
    super();
    this.content = '';
    this.placement = 'top';
    this.disabled = false;
    this.open = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.#onEnter);
    this.addEventListener('pointerleave', this.#onLeave);
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onLeave);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('pointerenter', this.#onEnter);
    this.removeEventListener('pointerleave', this.#onLeave);
    this.removeEventListener('focusin', this.#onFocusIn);
    this.removeEventListener('focusout', this.#onLeave);
    document.removeEventListener('keydown', this.#onKey);
    clearTimeout(this.#showTimer);
    clearTimeout(this.#hideTimer);
  }

  override willUpdate(changed: PropertyValues<this>) {
    if (changed.has('content')) this.#syncContent();
    if (changed.has('disabled') && this.disabled) this.hide();
  }

  /** The light-DOM element that holds the tooltip text. */
  get #contentEl(): HTMLElement | null {
    return this.querySelector(':scope > [slot="content"]');
  }

  /** Copies `content` into a light-DOM span, so the trigger can reference it (aria-describedby cannot cross into a shadow root). */
  #syncContent() {
    if (!this.content) return;
    let el = this.#contentEl;
    if (!el) {
      el = document.createElement('span');
      el.slot = 'content';
      el.dataset.generated = '';
      this.append(el);
    }
    if (el.dataset.generated !== undefined) el.textContent = this.content;
  }

  /** The focusable element of the trigger, also inside an open shadow root (for example baroni-button's native button). */
  #findTarget(): HTMLElement | null {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
    const el = slot?.assignedElements({ flatten: true })[0] as HTMLElement | undefined;
    if (!el) return null;
    if (el.matches(FOCUSABLE)) return el;
    return (el.shadowRoot?.querySelector<HTMLElement>(FOCUSABLE) ?? el.querySelector<HTMLElement>(FOCUSABLE) ?? el) || null;
  }

  #describe = async () => {
    // A trigger rendered by another component (baroni-button) creates its native control on its first update.
    await Promise.resolve();
    const host = this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])')?.assignedElements({ flatten: true })[0] as
      | (HTMLElement & { updateComplete?: Promise<unknown> })
      | undefined;
    if (host?.updateComplete) await host.updateComplete;
    const target = this.#findTarget();
    const content = this.#contentEl;
    if (this.#target && this.#target !== target) this.#target.ariaDescribedByElements = null;
    this.#target = target;
    if (target && content) target.ariaDescribedByElements = [content];
  };

  #onEnter = () => {
    if (this.disabled) return;
    clearTimeout(this.#hideTimer);
    if (this.open) return;
    clearTimeout(this.#showTimer);
    this.#showTimer = window.setTimeout(() => this.show(), ms(this, '--baroni-tooltip-show-delay'));
  };

  #onFocusIn = () => {
    if (this.disabled) return;
    clearTimeout(this.#hideTimer);
    this.show();
  };

  #onLeave = () => {
    clearTimeout(this.#showTimer);
    clearTimeout(this.#hideTimer);
    this.#hideTimer = window.setTimeout(() => {
      // Keep it open while the trigger still has focus (pointer left) or the pointer is still over it (focus left).
      if (this.matches(':focus-within') || this.matches(':hover')) return;
      this.hide();
    }, ms(this, '--baroni-tooltip-hide-delay'));
  };

  #onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.open) {
      e.stopPropagation();
      this.hide();
    }
  };

  get #popover(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="tooltip"]');
  }

  /** Shows the tooltip now. */
  show() {
    const pop = this.#popover;
    if (this.disabled || !pop || this.open || !this.#contentEl) return;
    pop.showPopover();
    this.open = true;
    document.addEventListener('keydown', this.#onKey, true);
    this.dispatchEvent(new CustomEvent('baroni-show', { bubbles: true, composed: true }));
  }

  /** Hides the tooltip now. */
  hide() {
    clearTimeout(this.#showTimer);
    const pop = this.#popover;
    if (!this.open || !pop) return;
    if (pop.matches(':popover-open')) pop.hidePopover();
    this.open = false;
    document.removeEventListener('keydown', this.#onKey, true);
    this.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true }));
  }

  override render() {
    return html`<span part="anchor"><slot @slotchange=${this.#describe}></slot></span
      ><div part="tooltip" id=${this.#id} popover="manual" role="tooltip"><slot name="content" @slotchange=${this.#describe}></slot></div>`;
  }
}

defineElement('baroni-tooltip', BaroniTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tooltip': BaroniTooltip;
  }
}
