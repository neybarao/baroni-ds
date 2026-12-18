import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type BadgeVariant = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger';
export type BadgeAppearance = 'subtle' | 'solid';
export type BadgeSize = 'sm' | 'md';

/**
 * `<baroni-badge>` is a short, static label for a status, a category or a count.
 *
 * @summary Short status label in six color variants, two appearances and two sizes.
 *
 * @attr variant - `neutral` (default), `brand`, `info`, `success`, `warning` or `danger`.
 * @attr appearance - `subtle` (default, tinted background) or `solid` (strong fill, for more emphasis).
 * @attr size - `sm` or `md` (default). Heights 20 and 24px.
 * @attr icon - Icon name shown before the text.
 *
 * @slot - Badge text. Keep it to one or two words.
 * @slot start - Content before the text (replaces `icon`).
 *
 * @csspart base - The badge box.
 */
export class BaroniBadge extends BaroniElement {
  static override properties = {
    variant: { reflect: true },
    appearance: { reflect: true },
    size: { reflect: true },
    icon: {},
  };

  declare variant: BadgeVariant;
  declare appearance: BadgeAppearance;
  declare size: BadgeSize;
  declare icon: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_font-size: var(--baroni-badge-font-size-md);
        --_line-height: var(--baroni-badge-line-height-md);
        --_fg: var(--baroni-badge-neutral-text-subtle);
        --_bg: var(--baroni-badge-neutral-background-subtle);
        display: inline-flex;
        vertical-align: middle;
        max-inline-size: 100%;
      }
      :host([size='sm']) {
        --_font-size: var(--baroni-badge-font-size-sm);
        --_line-height: var(--baroni-badge-line-height-sm);
      }
      :host([appearance='solid']) {
        --_fg: var(--baroni-badge-neutral-text-solid);
        --_bg: var(--baroni-badge-neutral-background-solid);
      }
      :host([variant='brand']) {
        --_fg: var(--baroni-badge-brand-text-subtle);
        --_bg: var(--baroni-badge-brand-background-subtle);
      }
      :host([variant='brand'][appearance='solid']) {
        --_fg: var(--baroni-badge-brand-text-solid);
        --_bg: var(--baroni-badge-brand-background-solid);
      }
      :host([variant='info']) {
        --_fg: var(--baroni-badge-info-text-subtle);
        --_bg: var(--baroni-badge-info-background-subtle);
      }
      :host([variant='info'][appearance='solid']) {
        --_fg: var(--baroni-badge-info-text-solid);
        --_bg: var(--baroni-badge-info-background-solid);
      }
      :host([variant='success']) {
        --_fg: var(--baroni-badge-success-text-subtle);
        --_bg: var(--baroni-badge-success-background-subtle);
      }
      :host([variant='success'][appearance='solid']) {
        --_fg: var(--baroni-badge-success-text-solid);
        --_bg: var(--baroni-badge-success-background-solid);
      }
      :host([variant='warning']) {
        --_fg: var(--baroni-badge-warning-text-subtle);
        --_bg: var(--baroni-badge-warning-background-subtle);
      }
      :host([variant='warning'][appearance='solid']) {
        --_fg: var(--baroni-badge-warning-text-solid);
        --_bg: var(--baroni-badge-warning-background-solid);
      }
      :host([variant='danger']) {
        --_fg: var(--baroni-badge-danger-text-subtle);
        --_bg: var(--baroni-badge-danger-background-subtle);
      }
      :host([variant='danger'][appearance='solid']) {
        --_fg: var(--baroni-badge-danger-text-solid);
        --_bg: var(--baroni-badge-danger-background-solid);
      }

      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-badge-gap);
        min-inline-size: 0;
        padding-block: var(--baroni-badge-padding-block);
        padding-inline: var(--baroni-badge-padding-inline);
        border-radius: var(--baroni-badge-radius);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        font-weight: var(--baroni-badge-font-weight);
        white-space: nowrap;
      }
      .text {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
        font-size: var(--baroni-badge-icon-size);
      }
      ::slotted([slot='start']) {
        display: inline-flex;
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'neutral';
    this.appearance = 'subtle';
    this.size = 'md';
    this.icon = '';
  }

  override render() {
    return html`<span part="base"
      ><slot name="start">${this.icon ? html`<baroni-icon name=${this.icon} size="inherit"></baroni-icon>` : nothing}</slot
      ><span class="text"><slot></slot></span
    ></span>`;
  }
}

defineElement('baroni-badge', BaroniBadge);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-badge': BaroniBadge;
  }
}
