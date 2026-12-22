import { css, html, nothing } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type TagVariant = 'neutral' | 'brand';
export type TagSize = 'sm' | 'md';

/**
 * `<baroni-tag>` labels an item with a keyword, a filter or a chosen value, and can have a remove button.
 *
 * @summary Compact keyword or chosen value, optionally removable.
 *
 * @attr variant - `neutral` (default) or `brand`.
 * @attr size - `sm` or `md` (default). Follows the control heights and density (28 and 32px by default).
 * @attr icon - Icon name shown before the text.
 * @attr removable - Shows a remove button at the end.
 * @attr remove-label - Start of the remove button's accessible name; the tag text is added to it. Default "Remove" (translate it).
 * @attr disabled - Dims the tag and disables the remove button.
 *
 * @slot - Tag text. Keep it short.
 * @slot start - Content before the text (replaces `icon`), such as a small avatar.
 *
 * @csspart base - The tag box.
 * @csspart label - The text wrapper.
 * @csspart remove - The remove button.
 *
 * @fires baroni-remove - The remove button was pressed (or Delete/Backspace while it has focus). The tag does not remove itself: update your data, then move focus to a nearby tag or the related input.
 */
export class BaroniTag extends BaroniElement {
  static override properties = {
    variant: { reflect: true },
    size: { reflect: true },
    icon: {},
    removable: { type: Boolean, reflect: true },
    removeLabel: { attribute: 'remove-label' },
    disabled: { type: Boolean, reflect: true },
  };

  declare variant: TagVariant;
  declare size: TagSize;
  declare icon: string;
  declare removable: boolean;
  declare removeLabel: string;
  declare disabled: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_height: var(--baroni-tag-height-md);
        --_pad: var(--baroni-tag-padding-inline-md);
        --_font-size: var(--baroni-tag-font-size-md);
        --_line-height: var(--baroni-tag-line-height-md);
        --_fg: var(--baroni-tag-text-neutral);
        --_bg: var(--baroni-tag-background-neutral);
        --_border: var(--baroni-tag-border-neutral);
        display: inline-flex;
        vertical-align: middle;
        max-inline-size: 100%;
      }
      :host([size='sm']) {
        --_height: var(--baroni-tag-height-sm);
        --_pad: var(--baroni-tag-padding-inline-sm);
        --_font-size: var(--baroni-tag-font-size-sm);
        --_line-height: var(--baroni-tag-line-height-sm);
      }
      :host([variant='brand']) {
        --_fg: var(--baroni-tag-text-brand);
        --_bg: var(--baroni-tag-background-brand);
        --_border: var(--baroni-tag-border-brand);
      }
      :host([disabled]) {
        --_fg: var(--baroni-tag-text-disabled);
        --_bg: var(--baroni-tag-background-disabled);
        --_border: var(--baroni-tag-background-disabled);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--baroni-tag-gap);
        min-inline-size: 0;
        block-size: var(--_height);
        padding-inline: var(--_pad);
        border: var(--baroni-tag-border-width) solid var(--_border);
        border-radius: var(--baroni-tag-radius);
        background: var(--_bg);
        color: var(--_fg);
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        font-weight: var(--baroni-tag-font-weight);
        white-space: nowrap;
      }
      :host([removable]) [part='base'] {
        padding-inline-end: 0;
      }
      [part='label'] {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
        font-size: var(--baroni-tag-icon-size);
      }
      ::slotted([slot='start']) {
        display: inline-flex;
      }
      /* Square button as tall as the tag (inside the border), flush with the end. */
      [part='remove'] {
        all: unset;
        box-sizing: border-box;
        display: inline-grid;
        place-items: center;
        flex: none;
        block-size: calc(var(--_height) - 2 * var(--baroni-tag-border-width));
        aspect-ratio: 1;
        border-radius: var(--baroni-tag-radius);
        color: inherit;
        cursor: pointer;
      }
      [part='remove']:hover {
        background: var(--baroni-tag-background-remove-hover);
      }
      [part='remove']:active {
        background: var(--baroni-tag-background-remove-active);
      }
      [part='remove']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='remove']:disabled {
        cursor: not-allowed;
        background: none;
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: CanvasText;
        }
        :host([disabled]) [part='base'] {
          border-color: GrayText;
          color: GrayText;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'neutral';
    this.size = 'md';
    this.icon = '';
    this.removable = false;
    this.removeLabel = 'Remove';
    this.disabled = false;
  }

  #remove(): void {
    if (this.disabled) return;
    this.dispatchEvent(new CustomEvent('baroni-remove', { bubbles: true, composed: true }));
  }

  #onKey(e: KeyboardEvent): void {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      this.#remove();
    }
  }

  #name(): string {
    const text = (this.textContent ?? '').replace(/\s+/g, ' ').trim();
    return text ? `${this.removeLabel} ${text}` : this.removeLabel;
  }

  override render() {
    const remove = this.removable
      ? html`<button
          part="remove"
          type="button"
          aria-label=${this.#name()}
          ?disabled=${this.disabled}
          @click=${this.#remove}
          @keydown=${this.#onKey}
        >
          <baroni-icon name="close" size="inherit"></baroni-icon>
        </button>`
      : nothing;
    return html`<span part="base"
      ><slot name="start">${this.icon ? html`<baroni-icon name=${this.icon} size="inherit"></baroni-icon>` : nothing}</slot
      ><span part="label"><slot @slotchange=${() => this.requestUpdate()}></slot></span>${remove}</span
    >`;
  }
}

defineElement('baroni-tag', BaroniTag);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-tag': BaroniTag;
  }
}
