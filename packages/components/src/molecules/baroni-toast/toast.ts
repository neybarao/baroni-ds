import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { durationMs } from '../../shared/overlay.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-button/button.js';

export type ToastVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const ICONS: Record<ToastVariant, string> = {
  neutral: 'info',
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  danger: 'error',
};

/**
 * `<baroni-toast>` is a short, temporary message about something that just happened, such as "Changes saved".
 * Put it in a `<baroni-toast-region>`, or create it with the `toast()` function.
 *
 * @summary Temporary notification with a status icon, optional heading and action, and a close button. Disappears after a few seconds.
 *
 * @attr variant - `neutral` (default), `info`, `success`, `warning` or `danger`. Sets the icon; `danger` is announced at once.
 * @attr heading - Short title shown in bold above the message.
 * @attr icon - Icon name that replaces the variant's default icon.
 * @attr duration - Milliseconds before it closes by itself. Default 5000. `0` keeps it until the user closes it. Toasts with an action never close by themselves.
 * @attr close-label - Accessible name of the close button. Default "Dismiss" (translate it).
 *
 * @slot - The message.
 * @slot heading - Rich heading (replaces `heading`).
 * @slot action - One button for a quick action, such as Undo.
 *
 * @csspart base - The toast box.
 * @csspart icon - Icon wrapper.
 * @csspart content - Heading, message and action.
 * @csspart heading - The heading.
 * @csspart message - Wrapper of the default slot.
 * @csspart action - Wrapper of the action slot.
 * @csspart close - The close button.
 *
 * @fires baroni-close - Before the toast closes, from the close button, the timer or `close()`. `detail: { reason: 'button' | 'timeout' | 'method' }`. Cancelable.
 * @fires baroni-hide - After the toast closed and was removed from the page.
 */
export class BaroniToast extends BaroniElement {
  static override properties = {
    variant: { reflect: true },
    heading: {},
    icon: {},
    duration: { type: Number },
    closeLabel: { attribute: 'close-label' },
    hasAction: { state: true },
    hasHeading: { state: true },
  };

  declare variant: ToastVariant;
  declare heading: string;
  declare icon: string;
  declare duration: number;
  declare closeLabel: string;
  declare hasAction: boolean;
  declare hasHeading: boolean;

  #timer = 0;
  #remaining = 0;
  #startedAt = 0;
  #paused = 0;
  #closing = false;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_icon: var(--baroni-toast-icon-neutral);
        display: block;
        pointer-events: auto;
        transition-property: opacity, transform;
        transition-duration: var(--baroni-motion-duration-lg);
        transition-timing-function: var(--baroni-motion-easing-enter);
      }
      @starting-style {
        :host {
          opacity: 0;
          transform: translateY(var(--_from, var(--baroni-space-xs)));
        }
      }
      :host([data-leaving]) {
        opacity: 0;
        transition-timing-function: var(--baroni-motion-easing-exit);
      }
      :host([variant='info']) {
        --_icon: var(--baroni-toast-icon-info);
      }
      :host([variant='success']) {
        --_icon: var(--baroni-toast-icon-success);
      }
      :host([variant='warning']) {
        --_icon: var(--baroni-toast-icon-warning);
      }
      :host([variant='danger']) {
        --_icon: var(--baroni-toast-icon-danger);
      }
      [part='base'] {
        display: flex;
        align-items: flex-start;
        gap: var(--baroni-toast-gap);
        box-sizing: border-box;
        inline-size: 100%;
        padding: var(--baroni-toast-padding);
        border: var(--baroni-toast-border-width) solid var(--baroni-toast-border-default);
        border-radius: var(--baroni-toast-radius);
        background: var(--baroni-toast-background-default);
        color: var(--baroni-toast-text-default);
        box-shadow: var(--baroni-elevation-lg);
        font-family: var(--baroni-font-family-sans);
        font-size: var(--baroni-toast-font-size);
        line-height: var(--baroni-toast-line-height);
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        block-size: var(--baroni-toast-line-height);
        align-items: center;
        color: var(--_icon);
        font-size: var(--baroni-toast-icon-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='content'] {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-toast-content-gap);
        flex: 1;
        min-inline-size: 0;
      }
      [part='heading'] {
        margin: 0;
        font-weight: var(--baroni-toast-heading-font-weight);
      }
      [part='heading']:not([hidden]) + [part='message'] {
        color: var(--baroni-toast-text-message);
      }
      [part='heading'][hidden],
      [part='action'][hidden] {
        display: none;
      }
      [part='action'] {
        display: flex;
        padding-block-start: var(--baroni-toast-content-gap);
      }
      [part='close'] {
        flex: none;
        margin-block: calc(-1 * var(--baroni-toast-content-gap));
        margin-inline-end: calc(-1 * var(--baroni-toast-content-gap));
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'neutral';
    this.heading = '';
    this.icon = '';
    this.duration = 5000;
    this.closeLabel = 'Dismiss';
    this.hasAction = false;
    this.hasHeading = false;
    this.addEventListener('pointerenter', () => this.#pause());
    this.addEventListener('pointerleave', () => this.#resume());
    this.addEventListener('focusin', () => this.#pause());
    this.addEventListener('focusout', (e) => {
      if (!this.contains(e.relatedTarget as Node) && !this.renderRoot.contains(e.relatedTarget as Node)) this.#resume();
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#closing = false;
    this.removeAttribute('data-leaving');
    this.#paused = 0;
    this.#remaining = 0;
    this.updateComplete.then(() => this.#start());
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
  }

  override updated(changed: PropertyValues<this>) {
    if (changed.has('duration') || changed.has('hasAction')) {
      this.#remaining = 0;
      this.#start();
    }
  }

  /** Whether the timer applies: a positive duration and no action. */
  get #timed() {
    return this.duration > 0 && !this.hasAction;
  }

  #start() {
    clearTimeout(this.#timer);
    if (!this.isConnected || !this.#timed || this.#paused > 0) return;
    const ms = this.#remaining > 0 ? this.#remaining : this.duration;
    this.#remaining = ms;
    this.#startedAt = performance.now();
    this.#timer = window.setTimeout(() => this.close('timeout'), ms);
  }

  #pause() {
    if (this.#paused++ > 0) return;
    if (!this.#timed) return;
    clearTimeout(this.#timer);
    this.#remaining = Math.max(0, this.#remaining - (performance.now() - this.#startedAt));
  }

  #resume() {
    if (this.#paused === 0) return;
    this.#paused = 0;
    this.#start();
  }

  /**
   * Closes the toast: fires the cancelable `baroni-close`, plays the exit transition, removes the element and fires
   * `baroni-hide`. Returns false when canceled.
   */
  close(reason: 'button' | 'timeout' | 'method' = 'method'): boolean {
    if (this.#closing) return true;
    const ok = this.dispatchEvent(new CustomEvent('baroni-close', { bubbles: true, composed: true, cancelable: true, detail: { reason } }));
    if (!ok) {
      if (reason === 'timeout') this.#remaining = 0;
      return false;
    }
    this.#closing = true;
    clearTimeout(this.#timer);
    // Keep focus in the page: hand it to the next toast, or let it fall back to the document.
    const hadFocus = this.matches(':focus-within');
    this.setAttribute('data-leaving', '');
    const wait = durationMs(this, '--baroni-motion-duration-lg');
    window.setTimeout(() => {
      const parent = this.parentElement;
      const next = (this.nextElementSibling ?? this.previousElementSibling) as HTMLElement | null;
      this.remove();
      if (hadFocus && next instanceof BaroniToast) next.focusClose();
      parent?.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true, detail: { toast: this } }));
      this.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: false, composed: true }));
    }, wait);
    return true;
  }

  /** Moves focus to the close button (used by keyboard shortcuts that jump to notifications). */
  focusClose() {
    const close = this.renderRoot.querySelector<HTMLElement>('[part="close"]');
    close?.focus();
  }

  /** Text that screen readers announce when the toast appears. */
  get announcement(): string {
    const heading = this.heading || this.querySelector('[slot="heading"]')?.textContent || '';
    const message = [...this.childNodes]
      .filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !(n as Element).slot))
      .map((n) => n.textContent ?? '')
      .join(' ');
    return [heading, message].map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean).join('. ');
  }

  #slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || (n.textContent ?? '').trim());
    if (slot.name === 'action') this.hasAction = filled;
    if (slot.name === 'heading') this.hasHeading = filled;
  }

  override render() {
    const icon = this.icon || ICONS[this.variant] || ICONS.neutral;
    const showHeading = Boolean(this.heading) || this.hasHeading;
    return html`<div part="base">
      <span part="icon"><baroni-icon name=${icon} size="inherit"></baroni-icon></span>
      <div part="content">
        <p part="heading" ?hidden=${!showHeading}><slot name="heading" @slotchange=${this.#slotChange}>${this.heading}</slot></p>
        <div part="message"><slot></slot></div>
        <div part="action" ?hidden=${!this.hasAction}><slot name="action" @slotchange=${this.#slotChange}></slot></div>
      </div>
      <baroni-button
        part="close"
        variant="ghost"
        size="sm"
        type="button"
        icon-only
        icon-start="close"
        label=${this.closeLabel}
        @click=${() => this.close('button')}
      ></baroni-button>
    </div>`;
  }
}

defineElement('baroni-toast', BaroniToast);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-toast': BaroniToast;
  }
}
