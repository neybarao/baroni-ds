import { css, html } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniToast, type ToastVariant } from '../../molecules/baroni-toast/toast.js';
import '../../atoms/baroni-button/button.js';

export type ToastPlacement = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

/**
 * `<baroni-toast-region>` shows `<baroni-toast>` notifications in a corner of the screen, above everything else,
 * and announces each one to screen readers. Most apps need one region; `toast()` creates it when missing.
 *
 * @summary Screen corner that stacks toasts in the top layer and announces them to screen readers.
 *
 * @attr placement - `bottom-end` (default), `bottom`, `bottom-start`, `top-end`, `top` or `top-start`. start/end follow the text direction.
 * @attr label - Accessible name of the region. Default "Notifications" (translate it).
 *
 * @slot - `baroni-toast` elements. New toasts go nearest to the screen edge.
 *
 * @csspart region - The fixed container (popover=manual, role=region).
 */
export class BaroniToastRegion extends BaroniElement {
  static override properties = {
    placement: { reflect: true },
    label: {},
  };

  declare placement: ToastPlacement;
  declare label: string;

  #announced = new WeakSet<Element>();

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: contents;
      }
      [part='region'] {
        position: fixed;
        inset: auto;
        inset-block-end: var(--baroni-toast-viewport-margin);
        inset-inline-end: var(--baroni-toast-viewport-margin);
        box-sizing: border-box;
        inline-size: min(24em, calc(100vw - 2 * var(--baroni-toast-viewport-margin)));
        max-block-size: calc(100dvh - 2 * var(--baroni-toast-viewport-margin));
        margin: 0;
        padding: 0;
        border: 0;
        background: none;
        overflow: visible;
        display: none;
        flex-direction: column;
        gap: var(--baroni-toast-stack-gap);
        pointer-events: none;
        font-family: var(--baroni-font-family-sans);
      }
      [part='region']:popover-open {
        display: flex;
      }
      :host([placement^='top']) [part='region'] {
        inset-block: var(--baroni-toast-viewport-margin) auto;
        flex-direction: column-reverse;
      }
      :host([placement$='-start']) [part='region'] {
        inset-inline: var(--baroni-toast-viewport-margin) auto;
      }
      :host([placement='top']) [part='region'],
      :host([placement='bottom']) [part='region'] {
        inset-inline: 0;
        margin-inline: auto;
      }
      :host([placement^='top']) ::slotted(*) {
        --_from: calc(-1 * var(--baroni-space-xs));
      }
    `,
  ];

  constructor() {
    super();
    this.placement = 'bottom-end';
    this.label = 'Notifications';
  }

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('baroni-show', this.#onOverlayShow);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('baroni-show', this.#onOverlayShow);
  }

  // A modal opened after the region sits above it in the top layer. Showing the region again moves it back on top.
  #onOverlayShow = (e: Event) => {
    const region = this.#region;
    if (!region?.matches(':popover-open') || (e.target as Element)?.localName !== 'baroni-modal') return;
    region.hidePopover();
    region.showPopover();
  };

  get #region(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="region"]');
  }

  #onSlotChange = () => {
    const region = this.#region;
    if (!region) return;
    const toasts = [...this.children].filter((c): c is BaroniToast => c instanceof BaroniToast);
    const fresh = toasts.filter((t) => !this.#announced.has(t));
    if (toasts.length === 0) {
      if (region.matches(':popover-open')) region.hidePopover();
      return;
    }
    if (fresh.length && !region.matches(':popover-open')) region.showPopover();
    for (const t of fresh) {
      this.#announced.add(t);
      t.updateComplete.then(() => this.#announce(t));
    }
  };

  #announce(t: BaroniToast) {
    const live = this.renderRoot.querySelector<HTMLElement>(t.variant === 'danger' ? '[data-live="assertive"]' : '[data-live="polite"]');
    if (!live) return;
    // Clear, then write on the next frame, so the same text twice is announced twice.
    live.textContent = '';
    requestAnimationFrame(() => {
      live.textContent = t.announcement;
    });
  }

  override render() {
    return html`<div part="region" popover="manual" role="region" aria-label=${this.label}>
        <slot @slotchange=${this.#onSlotChange}></slot>
      </div>
      <div class="sr-only" data-live="polite" role="status"></div>
      <div class="sr-only" data-live="assertive" role="alert"></div>`;
  }
}

defineElement('baroni-toast-region', BaroniToastRegion);

export interface ToastOptions {
  /** Short title above the message. */
  heading?: string;
  variant?: ToastVariant;
  /** Milliseconds before it closes by itself. Default 5000; 0 keeps it open. */
  duration?: number;
  /** One quick action, such as Undo. A toast with an action does not close by itself. */
  action?: { label: string; onClick?: (toast: BaroniToast) => void };
  /** Icon name that replaces the variant's icon. */
  icon?: string;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Region to use. Default: the first baroni-toast-region in the document, created at the end of body when missing. */
  region?: BaroniToastRegion;
}

/**
 * Shows a toast and returns it. Creates a `<baroni-toast-region>` at the end of `<body>` when the page has none.
 *
 * @example toast('Changes saved', { variant: 'success' });
 */
export function toast(message: string, options: ToastOptions = {}): BaroniToast {
  const region = options.region ?? document.querySelector('baroni-toast-region') ?? document.body.appendChild(document.createElement('baroni-toast-region'));
  const t = document.createElement('baroni-toast');
  t.textContent = message;
  if (options.heading) t.heading = options.heading;
  if (options.variant) t.variant = options.variant;
  if (options.duration !== undefined) t.duration = options.duration;
  if (options.icon) t.icon = options.icon;
  if (options.closeLabel) t.closeLabel = options.closeLabel;
  if (options.action) {
    const { label, onClick } = options.action;
    const b = document.createElement('baroni-button');
    b.slot = 'action';
    b.setAttribute('variant', 'secondary');
    b.setAttribute('size', 'sm');
    b.setAttribute('type', 'button');
    b.textContent = label;
    b.addEventListener('click', () => {
      onClick?.(t);
      t.close('method');
    });
    t.append(b);
  }
  region.append(t);
  return t;
}

declare global {
  interface HTMLElementTagNameMap {
    'baroni-toast-region': BaroniToastRegion;
  }
}
