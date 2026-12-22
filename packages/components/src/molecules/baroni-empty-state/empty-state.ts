import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

export type EmptyStateSize = 'sm' | 'md';

/**
 * `<baroni-empty-state>` fills a place that has no content yet, says why, and offers the next step.
 *
 * @summary Icon, heading, short explanation and actions for an empty list, search or page.
 *
 * @attr heading - What is empty or what happened, for example "No invoices yet".
 * @attr heading-level - Heading level, 2 to 6. Default 3. Match the page outline.
 * @attr icon - Icon name. Default `inbox`. Set it to an empty string to show no icon.
 * @attr size - `sm` (inside a card, a table or a panel) or `md` (default, a whole page or section).
 *
 * @slot - Short explanation: why it is empty and what to do.
 * @slot icon - Custom illustration (replaces the icon).
 * @slot heading - Rich heading (replaces `heading`).
 * @slot actions - One primary action, and at most one more.
 *
 * @csspart base - The centered column.
 * @csspart icon - The icon circle.
 * @csspart heading - The heading (role=heading).
 * @csspart body - Wrapper of the explanation.
 * @csspart actions - Wrapper of the actions.
 */
export class BaroniEmptyState extends BaroniElement {
  static override properties = {
    heading: {},
    headingLevel: { type: Number, attribute: 'heading-level' },
    icon: {},
    size: { reflect: true },
    _hasActions: { state: true },
    _hasBody: { state: true },
    _hasIconSlot: { state: true },
  };

  declare heading: string;
  declare headingLevel: number;
  declare icon: string;
  declare size: EmptyStateSize;
  declare _hasActions: boolean;
  declare _hasBody: boolean;
  declare _hasIconSlot: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_gap: var(--baroni-empty-state-gap-md);
        --_padding: var(--baroni-empty-state-padding-md);
        --_icon: var(--baroni-empty-state-icon-size-md);
        --_box: var(--baroni-empty-state-icon-box-md);
        --_h-size: var(--baroni-empty-state-heading-font-size-md);
        --_h-lh: var(--baroni-empty-state-heading-line-height-md);
        display: block;
      }
      :host([size='sm']) {
        --_gap: var(--baroni-empty-state-gap-sm);
        --_padding: var(--baroni-empty-state-padding-sm);
        --_icon: var(--baroni-empty-state-icon-size-sm);
        --_box: var(--baroni-empty-state-icon-box-sm);
        --_h-size: var(--baroni-empty-state-heading-font-size-sm);
        --_h-lh: var(--baroni-empty-state-heading-line-height-sm);
      }
      [part='base'] {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--_gap);
        padding: var(--_padding);
        text-align: center;
      }
      [part='icon'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--_box);
        block-size: var(--_box);
        border-radius: var(--baroni-empty-state-radius);
        background: var(--baroni-empty-state-background-icon);
        color: var(--baroni-empty-state-icon-default);
      }
      .slotted-icon {
        display: contents;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
        font-size: var(--_icon);
      }
      [part='heading'] {
        margin: 0;
        color: var(--baroni-empty-state-text-default);
        font-size: var(--_h-size);
        line-height: var(--_h-lh);
        font-weight: var(--baroni-empty-state-heading-font-weight);
      }
      [part='body'] {
        /* A comfortable measure for one or two sentences. */
        max-inline-size: 45ch;
        color: var(--baroni-empty-state-text-body);
        font-size: var(--baroni-empty-state-font-size);
        line-height: var(--baroni-empty-state-line-height);
      }
      [part='actions'] {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--baroni-empty-state-actions-gap);
        margin-block-start: var(--baroni-empty-state-actions-margin);
      }
      [part='icon'][hidden],
      [part='body'][hidden],
      [part='actions'][hidden] {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this.heading = '';
    this.headingLevel = 3;
    this.icon = 'inbox';
    this.size = 'md';
    this._hasActions = false;
    this._hasBody = false;
    this._hasIconSlot = false;
  }

  private _onSlot = (e: Event) => {
    const slot = e.target as HTMLSlotElement;
    const has = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || n.textContent?.trim());
    if (slot.name === 'actions') this._hasActions = has;
    else if (slot.name === 'icon') this._hasIconSlot = has;
    else if (slot.name === '') this._hasBody = has;
  };

  override render() {
    const level = Math.min(6, Math.max(2, Math.round(this.headingLevel) || 3));
    const showIcon = this._hasIconSlot || !!this.icon;
    return html`<div part="base">
      <div part="icon" aria-hidden="true" ?hidden=${!showIcon}>
        <slot name="icon" @slotchange=${this._onSlot}
          >${this.icon ? html`<baroni-icon name=${this.icon} size="inherit"></baroni-icon>` : nothing}</slot
        >
      </div>
      <div part="heading" role="heading" aria-level=${level}><slot name="heading">${this.heading}</slot></div>
      <div part="body" ?hidden=${!this._hasBody}><slot @slotchange=${this._onSlot}></slot></div>
      <div part="actions" ?hidden=${!this._hasActions}><slot name="actions" @slotchange=${this._onSlot}></slot></div>
    </div>`;
  }
}

defineElement('baroni-empty-state', BaroniEmptyState);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-empty-state': BaroniEmptyState;
  }
}
