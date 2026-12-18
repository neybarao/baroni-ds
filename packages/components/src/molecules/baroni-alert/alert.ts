import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-button/button.js';

export type AlertVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const ICONS: Record<AlertVariant, string> = {
  neutral: 'info',
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  danger: 'error',
};

/**
 * `<baroni-alert>` shows an important message inside the page, such as an error summary or a notice.
 *
 * @summary Inline message with a status icon, optional heading, actions and close button.
 *
 * @attr variant - `info` (default), `neutral`, `success`, `warning` or `danger`.
 * @attr heading - Short title shown in bold above the message.
 * @attr icon - Icon name that replaces the variant's default icon.
 * @attr hide-icon - Hides the icon.
 * @attr dismissible - Shows a close button. Closing fires `baroni-close` and hides the alert.
 * @attr close-label - Accessible name of the close button. Default "Dismiss" (translate it).
 * @attr live - Announces the alert to screen readers when it appears or changes: `polite` (role=status), `assertive` (role=alert) or `off` (default, for alerts that are on the page from the start).
 *
 * @slot - The message.
 * @slot heading - Rich heading (replaces `heading`).
 * @slot icon - Custom icon (replaces the default icon).
 * @slot actions - Buttons or links shown below the message.
 *
 * @csspart base - The alert box.
 * @csspart icon - Icon wrapper.
 * @csspart content - Heading, message and actions.
 * @csspart heading - The heading.
 * @csspart message - Wrapper of the default slot.
 * @csspart actions - Wrapper of the actions slot.
 * @csspart close - The close button.
 *
 * @fires baroni-close - Before the alert hides after the close button is pressed. Cancelable: call `preventDefault()` to keep it open.
 */
export class BaroniAlert extends BaroniElement {
  static override properties = {
    variant: { reflect: true },
    heading: {},
    icon: {},
    hideIcon: { type: Boolean, reflect: true, attribute: 'hide-icon' },
    dismissible: { type: Boolean, reflect: true },
    closeLabel: { attribute: 'close-label' },
    live: { reflect: true },
    hasActions: { state: true },
    hasHeading: { state: true },
  };

  declare variant: AlertVariant;
  declare heading: string;
  declare icon: string;
  declare hideIcon: boolean;
  declare dismissible: boolean;
  declare closeLabel: string;
  declare live: 'off' | 'polite' | 'assertive';
  declare hasActions: boolean;
  declare hasHeading: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_fg: var(--baroni-alert-info-text-default);
        --_bg: var(--baroni-alert-info-background-default);
        --_border: var(--baroni-alert-info-border-default);
        --_icon: var(--baroni-alert-info-icon-default);
        display: block;
      }
      :host([variant='neutral']) {
        --_fg: var(--baroni-alert-neutral-text-default);
        --_bg: var(--baroni-alert-neutral-background-default);
        --_border: var(--baroni-alert-neutral-border-default);
        --_icon: var(--baroni-alert-neutral-icon-default);
      }
      :host([variant='success']) {
        --_fg: var(--baroni-alert-success-text-default);
        --_bg: var(--baroni-alert-success-background-default);
        --_border: var(--baroni-alert-success-border-default);
        --_icon: var(--baroni-alert-success-icon-default);
      }
      :host([variant='warning']) {
        --_fg: var(--baroni-alert-warning-text-default);
        --_bg: var(--baroni-alert-warning-background-default);
        --_border: var(--baroni-alert-warning-border-default);
        --_icon: var(--baroni-alert-warning-icon-default);
      }
      :host([variant='danger']) {
        --_fg: var(--baroni-alert-danger-text-default);
        --_bg: var(--baroni-alert-danger-background-default);
        --_border: var(--baroni-alert-danger-border-default);
        --_icon: var(--baroni-alert-danger-icon-default);
      }

      [part='base'] {
        display: flex;
        align-items: flex-start;
        gap: var(--baroni-alert-gap);
        padding: var(--baroni-alert-padding);
        border: var(--baroni-alert-border-width) solid var(--_border);
        border-radius: var(--baroni-alert-radius);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--baroni-alert-font-size);
        line-height: var(--baroni-alert-line-height);
      }
      [part='icon'] {
        display: inline-flex;
        flex: none;
        color: var(--_icon);
        font-size: var(--baroni-alert-icon-size);
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      [part='content'] {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-alert-content-gap);
        flex: 1;
        min-inline-size: 0;
      }
      [part='heading'] {
        margin: 0;
        font: inherit;
        font-weight: var(--baroni-alert-title-font-weight);
      }
      [part='heading'][hidden],
      [part='actions'][hidden] {
        display: none;
      }
      [part='actions'] {
        display: flex;
        flex-wrap: wrap;
        gap: var(--baroni-alert-content-gap);
        padding-block-start: var(--baroni-alert-content-gap);
      }
      [part='close'] {
        flex: none;
        margin-block: calc(-1 * var(--baroni-alert-content-gap));
        margin-inline-end: calc(-1 * var(--baroni-alert-content-gap));
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'info';
    this.heading = '';
    this.icon = '';
    this.hideIcon = false;
    this.dismissible = false;
    this.closeLabel = 'Dismiss';
    this.live = 'off';
    this.hasActions = false;
    this.hasHeading = false;
  }

  /** Hides the alert as if the close button was pressed (fires the cancelable `baroni-close`). */
  close(): boolean {
    const ok = this.dispatchEvent(new CustomEvent('baroni-close', { bubbles: true, composed: true, cancelable: true }));
    if (ok) this.hidden = true;
    return ok;
  }

  #slotChange(e: Event) {
    const slot = e.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === 1 || (n.textContent ?? '').trim());
    if (slot.name === 'actions') this.hasActions = filled;
    if (slot.name === 'heading') this.hasHeading = filled;
  }

  override render() {
    const role = this.live === 'assertive' ? 'alert' : this.live === 'polite' ? 'status' : nothing;
    const icon = this.icon || ICONS[this.variant] || ICONS.info;
    const showHeading = Boolean(this.heading) || this.hasHeading;
    return html`<div part="base" role=${role}>
      ${this.hideIcon
        ? nothing
        : html`<span part="icon"><slot name="icon"><baroni-icon name=${icon} size="inherit"></baroni-icon></slot></span>`}
      <div part="content">
        <p part="heading" ?hidden=${!showHeading}><slot name="heading" @slotchange=${this.#slotChange}>${this.heading}</slot></p>
        <div part="message"><slot></slot></div>
        <div part="actions" ?hidden=${!this.hasActions}><slot name="actions" @slotchange=${this.#slotChange}></slot></div>
      </div>
      ${this.dismissible
        ? html`<baroni-button
            part="close"
            variant="ghost"
            size="sm"
            type="button"
            icon-only
            icon-start="close"
            label=${this.closeLabel}
            @click=${() => this.close()}
          ></baroni-button>`
        : nothing}
    </div>`;
  }
}

defineElement('baroni-alert', BaroniAlert);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-alert': BaroniAlert;
  }
}
