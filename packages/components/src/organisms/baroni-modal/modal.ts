import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { focusTarget } from '../../shared/overlay.js';
import '../../atoms/baroni-button/button.js';

export type ModalSize = 'sm' | 'md' | 'lg';
export type ModalCloseSource = 'escape' | 'backdrop' | 'close-button' | 'method';

let count = 0;
let openModals = 0;
let savedOverflow = '';

/**
 * `<baroni-modal>` is a dialog that blocks the page until the user finishes or dismisses it.
 *
 * @summary Modal dialog on the native `<dialog>`: focus stays inside, the page behind is inert, Escape and the backdrop close it.
 *
 * @attr open - Whether the dialog is open. Set it to open or close the dialog from code.
 * @attr heading - Title of the dialog. It also names the dialog for screen readers.
 * @attr label - Accessible name when there is no visible heading.
 * @attr size - `sm`, `md` (default) or `lg`: maximum widths of 25, 35 and 45em of the inherited font size (400, 560 and 720px at 16px).
 * @attr hide-close - Hides the close button in the header. Escape still closes the dialog.
 * @attr close-label - Accessible name of the close button. Default "Close" (translate it).
 * @attr static-backdrop - A click on the backdrop does not close the dialog (for forms that would lose input).
 *
 * @slot - Body content.
 * @slot heading - Rich heading (replaces `heading`).
 * @slot footer - Actions, usually buttons, aligned to the end. Put the primary action last.
 *
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Heading and close button.
 * @csspart heading - The heading.
 * @csspart close - The close button.
 * @csspart body - Wrapper of the default slot.
 * @csspart footer - Wrapper of the footer slot.
 *
 * @fires baroni-request-close - Before the dialog closes from Escape, the backdrop, the close button or `hide()`. `detail: { source }`. Cancelable: call `preventDefault()` to keep it open.
 * @fires baroni-show - After the dialog opens.
 * @fires baroni-hide - After the dialog closes.
 */
export class BaroniModal extends BaroniElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    heading: {},
    label: {},
    size: { reflect: true },
    hideClose: { type: Boolean, reflect: true, attribute: 'hide-close' },
    closeLabel: { attribute: 'close-label' },
    staticBackdrop: { type: Boolean, reflect: true, attribute: 'static-backdrop' },
    hasFooter: { state: true },
    hasHeading: { state: true },
  };

  declare open: boolean;
  declare heading: string;
  declare label: string;
  declare size: ModalSize;
  declare hideClose: boolean;
  declare closeLabel: string;
  declare staticBackdrop: boolean;
  declare hasFooter: boolean;
  declare hasHeading: boolean;

  readonly #id = `baroni-modal-${++count}`;
  #pointerDownOnBackdrop = false;
  #locked = false;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_max: 35em;
        display: contents;
      }
      :host([size='sm']) {
        --_max: 25em;
      }
      :host([size='lg']) {
        --_max: 45em;
      }
      [part='dialog'] {
        box-sizing: border-box;
        inline-size: min(var(--_max), calc(100vw - 2 * var(--baroni-modal-viewport-margin)));
        max-inline-size: none;
        max-block-size: calc(100dvh - 2 * var(--baroni-modal-viewport-margin));
        margin: auto;
        padding: 0;
        border: var(--baroni-modal-border-width) solid var(--baroni-modal-border-default);
        border-radius: var(--baroni-modal-radius);
        background: var(--baroni-modal-background-default);
        color: var(--baroni-modal-text-default);
        box-shadow: var(--baroni-elevation-xl);
        font-family: var(--baroni-font-family-sans);
        overflow: hidden;
        opacity: 0;
        transform: translateY(var(--baroni-space-xs));
        transition-property: opacity, transform, display, overlay;
        transition-duration: var(--baroni-motion-duration-lg);
        transition-timing-function: var(--baroni-motion-easing-enter);
        transition-behavior: allow-discrete;
      }
      [part='dialog'][open] {
        display: flex;
        flex-direction: column;
        opacity: 1;
        transform: none;
      }
      @starting-style {
        [part='dialog'][open] {
          opacity: 0;
          transform: translateY(var(--baroni-space-xs));
        }
      }
      [part='dialog']::backdrop {
        background: var(--baroni-modal-backdrop);
        opacity: 0;
        transition-property: opacity, display, overlay;
        transition-duration: var(--baroni-motion-duration-lg);
        transition-behavior: allow-discrete;
      }
      [part='dialog'][open]::backdrop {
        opacity: 1;
      }
      @starting-style {
        [part='dialog'][open]::backdrop {
          opacity: 0;
        }
      }
      [part='dialog']:focus-visible {
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='header'] {
        display: flex;
        align-items: flex-start;
        gap: var(--baroni-modal-footer-gap);
        padding: var(--baroni-modal-padding);
        padding-block-end: 0;
      }
      [part='header'][hidden],
      [part='footer'][hidden] {
        display: none;
      }
      [part='heading'] {
        flex: 1;
        margin: 0;
        font-size: var(--baroni-modal-heading-font-size);
        line-height: var(--baroni-modal-heading-line-height);
        font-weight: var(--baroni-modal-heading-font-weight);
      }
      [part='close'] {
        flex: none;
        margin-block-start: calc((var(--baroni-modal-heading-line-height) - var(--baroni-button-height-sm)) / 2);
        margin-inline-end: calc(-1 * var(--baroni-modal-footer-gap));
      }
      [part='body'] {
        flex: 1;
        min-block-size: 0;
        overflow: auto;
        padding: var(--baroni-modal-gap) var(--baroni-modal-padding);
        font-size: var(--baroni-modal-font-size);
        line-height: var(--baroni-modal-line-height);
        color: var(--baroni-modal-text-body);
      }
      [part='header'][hidden] + [part='body'] {
        padding-block-start: var(--baroni-modal-padding);
      }
      [part='body'].last {
        padding-block-end: var(--baroni-modal-padding);
      }
      [part='footer'] {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--baroni-modal-footer-gap);
        font-size: var(--baroni-modal-font-size);
        line-height: var(--baroni-modal-line-height);
        padding: var(--baroni-modal-padding);
        padding-block-start: 0;
      }
    `,
  ];

  constructor() {
    super();
    this.open = false;
    this.heading = '';
    this.label = '';
    this.size = 'md';
    this.hideClose = false;
    this.closeLabel = 'Close';
    this.staticBackdrop = false;
    this.hasFooter = false;
    this.hasHeading = false;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#unlock();
  }

  get #dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector('dialog');
  }

  /** Opens the dialog. */
  show() {
    this.open = true;
  }

  /** Asks the dialog to close. Fires the cancelable `baroni-request-close` with source `method`. */
  hide() {
    this.#requestClose('method');
  }

  #requestClose(source: ModalCloseSource) {
    const ok = this.dispatchEvent(new CustomEvent('baroni-request-close', { bubbles: true, composed: true, cancelable: true, detail: { source } }));
    if (ok) this.open = false;
  }

  #lock() {
    if (this.#locked) return;
    this.#locked = true;
    if (openModals++ === 0) {
      savedOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
  }

  #unlock() {
    if (!this.#locked) return;
    this.#locked = false;
    if (--openModals === 0) document.documentElement.style.overflow = savedOverflow;
  }

  override updated(changed: PropertyValues<this>) {
    if (!changed.has('open')) return;
    const dialog = this.#dialog;
    if (!dialog) return;
    if (this.open && !dialog.open) {
      dialog.showModal();
      this.#lock();
      const auto = this.querySelector<HTMLElement>('[autofocus]');
      if (auto) (focusTarget(auto) ?? auto).focus();
      this.dispatchEvent(new CustomEvent('baroni-show', { bubbles: true, composed: true }));
    } else if (!this.open && dialog.open) {
      dialog.close();
      // The close event comes a task later; unlock scroll now so the page never stays locked after close().
      this.#unlock();
    }
  }

  #onCancel = (e: Event) => {
    // Escape: the browser would close the dialog; ask first.
    e.preventDefault();
    this.#requestClose('escape');
  };

  #onClose = () => {
    // The close event comes a task after close(): if the dialog was opened again meanwhile, it is stale.
    if (this.#dialog?.open) return;
    this.#unlock();
    if (this.open) this.open = false;
    this.dispatchEvent(new CustomEvent('baroni-hide', { bubbles: true, composed: true }));
  };

  #onPointerDown = (e: PointerEvent) => {
    this.#pointerDownOnBackdrop = e.target === this.#dialog;
  };

  #onClick = (e: MouseEvent) => {
    // A click whose target is the <dialog> itself landed on the backdrop (the content covers the box).
    const dialog = this.#dialog!;
    const r = dialog.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (e.target === dialog && outside && this.#pointerDownOnBackdrop && !this.staticBackdrop) this.#requestClose('backdrop');
    this.#pointerDownOnBackdrop = false;
  };

  #slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || (n.textContent ?? '').trim());
    if (slot.name === 'footer') this.hasFooter = filled;
    if (slot.name === 'heading') this.hasHeading = filled;
  }

  override render() {
    const showHeading = Boolean(this.heading) || this.hasHeading;
    const showHeader = showHeading || !this.hideClose;
    return html`<dialog
      part="dialog"
      aria-labelledby=${showHeading ? `${this.#id}-heading` : nothing}
      aria-label=${!showHeading && this.label ? this.label : nothing}
      @cancel=${this.#onCancel}
      @close=${this.#onClose}
      @pointerdown=${this.#onPointerDown}
      @click=${this.#onClick}
    >
      <header part="header" ?hidden=${!showHeader}>
        <h2 part="heading" id="${this.#id}-heading" ?hidden=${!showHeading}><slot name="heading" @slotchange=${this.#slotChange}>${this.heading}</slot></h2>
        ${this.hideClose
          ? nothing
          : html`<baroni-button
              part="close"
              variant="ghost"
              size="sm"
              type="button"
              icon-only
              icon-start="close"
              label=${this.closeLabel}
              @click=${() => this.#requestClose('close-button')}
            ></baroni-button>`}
      </header>
      <div part="body" class=${this.hasFooter ? '' : 'last'}><slot></slot></div>
      <footer part="footer" ?hidden=${!this.hasFooter}><slot name="footer" @slotchange=${this.#slotChange}></slot></footer>
    </dialog>`;
  }
}

defineElement('baroni-modal', BaroniModal);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-modal': BaroniModal;
  }
}
