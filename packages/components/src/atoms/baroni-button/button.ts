import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../baroni-icon/icon.js';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'submit' | 'reset' | 'button';

/**
 * `<baroni-button>` triggers an action, or navigates when `href` is set.
 *
 * @summary Button in five variants (primary, secondary, tertiary, ghost, link) and three sizes.
 *
 * @attr variant - `primary` (default), `secondary`, `tertiary`, `ghost` or `link`.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr type - `submit` (default, like a native button), `reset` or `button`. Works inside a `<form>`.
 * @attr disabled - Not focusable and not clickable.
 * @attr loading - Shows a spinner, keeps focus, ignores clicks and announces `loading-label`.
 * @attr loading-label - Text announced while loading. Default "Loading" (translate it).
 * @attr icon-start - Icon name shown before the label.
 * @attr icon-end - Icon name shown after the label.
 * @attr icon-only - Square button that shows only the icon. Requires `label`.
 * @attr label - Accessible name. Required for icon-only buttons; otherwise the visible text is the name.
 * @attr full-width - Fills the width of its container.
 * @attr href - Renders a link styled as a button. `target`, `rel` and `download` are passed through.
 *
 * @slot - Button text.
 * @slot start - Content before the text (replaces `icon-start`).
 * @slot end - Content after the text (replaces `icon-end`).
 *
 * @csspart control - The native `<button>` or `<a>`.
 * @csspart label - Wrapper of the default slot.
 * @csspart spinner - Loading indicator.
 */
export class BaroniButton extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    variant: { reflect: true },
    size: { reflect: true },
    type: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    iconStart: { attribute: 'icon-start' },
    iconEnd: { attribute: 'icon-end' },
    iconOnly: { type: Boolean, reflect: true, attribute: 'icon-only' },
    label: {},
    fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
    href: {},
    target: {},
    rel: {},
    download: {},
    formDisabled: { state: true },
  };

  declare variant: ButtonVariant;
  declare size: ButtonSize;
  declare type: ButtonType;
  declare disabled: boolean;
  declare loading: boolean;
  declare loadingLabel: string;
  declare iconStart: string;
  declare iconEnd: string;
  declare iconOnly: boolean;
  declare label: string;
  declare fullWidth: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare download: string | undefined;
  declare formDisabled: boolean;

  readonly #internals: ElementInternals;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_height: var(--baroni-button-height-md);
        --_padding: var(--baroni-button-padding-inline-md);
        --_font-size: var(--baroni-button-font-size-md);
        --_line-height: var(--baroni-button-line-height-md);
        --_icon: var(--baroni-button-icon-size-md);
        --_bg: var(--baroni-button-primary-background-default);
        --_bg-hover: var(--baroni-button-primary-background-hover);
        --_bg-active: var(--baroni-button-primary-background-active);
        --_fg: var(--baroni-button-primary-text-default);
        --_fg-hover: var(--baroni-button-primary-text-hover);
        --_fg-active: var(--baroni-button-primary-text-active);
        --_border: var(--baroni-button-primary-border-default);
        --_border-hover: var(--baroni-button-primary-border-hover);
        --_border-active: var(--baroni-button-primary-border-active);
        display: inline-flex;
        vertical-align: middle;
        max-inline-size: 100%;
      }
      :host([full-width]) { display: flex; }
      :host([size='sm']) {
        --_height: var(--baroni-button-height-sm);
        --_padding: var(--baroni-button-padding-inline-sm);
        --_font-size: var(--baroni-button-font-size-sm);
        --_line-height: var(--baroni-button-line-height-sm);
        --_icon: var(--baroni-button-icon-size-sm);
      }
      :host([size='lg']) {
        --_height: var(--baroni-button-height-lg);
        --_padding: var(--baroni-button-padding-inline-lg);
        --_font-size: var(--baroni-button-font-size-lg);
        --_line-height: var(--baroni-button-line-height-lg);
        --_icon: var(--baroni-button-icon-size-lg);
      }
      :host([variant='secondary']) {
        --_bg: var(--baroni-button-secondary-background-default);
        --_bg-hover: var(--baroni-button-secondary-background-hover);
        --_bg-active: var(--baroni-button-secondary-background-active);
        --_fg: var(--baroni-button-secondary-text-default);
        --_fg-hover: var(--baroni-button-secondary-text-hover);
        --_fg-active: var(--baroni-button-secondary-text-active);
        --_border: var(--baroni-button-secondary-border-default);
        --_border-hover: var(--baroni-button-secondary-border-hover);
        --_border-active: var(--baroni-button-secondary-border-active);
      }
      :host([variant='tertiary']) {
        --_bg: var(--baroni-button-tertiary-background-default);
        --_bg-hover: var(--baroni-button-tertiary-background-hover);
        --_bg-active: var(--baroni-button-tertiary-background-active);
        --_fg: var(--baroni-button-tertiary-text-default);
        --_fg-hover: var(--baroni-button-tertiary-text-hover);
        --_fg-active: var(--baroni-button-tertiary-text-active);
        --_border: var(--baroni-button-tertiary-border-default);
        --_border-hover: var(--baroni-button-tertiary-border-hover);
        --_border-active: var(--baroni-button-tertiary-border-active);
      }
      :host([variant='ghost']) {
        --_bg: var(--baroni-button-ghost-background-default);
        --_bg-hover: var(--baroni-button-ghost-background-hover);
        --_bg-active: var(--baroni-button-ghost-background-active);
        --_fg: var(--baroni-button-ghost-text-default);
        --_fg-hover: var(--baroni-button-ghost-text-hover);
        --_fg-active: var(--baroni-button-ghost-text-active);
        --_border: var(--baroni-button-ghost-border-default);
        --_border-hover: var(--baroni-button-ghost-border-hover);
        --_border-active: var(--baroni-button-ghost-border-active);
      }

      [part='control'] {
        position: relative;
        display: inline-flex;
        flex: 1 1 auto;
        align-items: center;
        justify-content: center;
        gap: var(--baroni-button-gap);
        min-block-size: var(--_height);
        min-inline-size: 0;
        margin: 0;
        padding-block: 0;
        padding-inline: var(--_padding);
        border: var(--baroni-button-border-width) solid var(--_border);
        border-radius: var(--baroni-button-radius);
        background: var(--_bg);
        color: var(--_fg);
        font-family: inherit;
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        font-weight: var(--baroni-button-font-weight);
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition-property: background-color, border-color, color;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      [part='control']:hover {
        background: var(--_bg-hover);
        border-color: var(--_border-hover);
        color: var(--_fg-hover);
      }
      [part='control']:active {
        background: var(--_bg-active);
        border-color: var(--_border-active);
        color: var(--_fg-active);
      }

      :host([icon-only]) [part='control'] {
        inline-size: var(--_height);
        padding-inline: 0;
      }

      /* Link: text only, inline height, always underlined so it is not identified by color alone. */
      :host([variant='link']) [part='control'] {
        min-block-size: 0;
        padding-inline: 0;
        border: 0;
        background: none;
        color: var(--baroni-button-link-text-default);
      }
      :host([variant='link']) [part='label'] { text-decoration: underline; text-underline-offset: 0.2em; }
      :host([variant='link']) [part='control']:hover { color: var(--baroni-button-link-text-hover); }
      :host([variant='link']) [part='control']:hover [part='label'] { text-decoration-thickness: 2px; }
      :host([variant='link']) [part='control']:active { color: var(--baroni-button-link-text-active); }

      :host([disabled]) [part='control'],
      [part='control'][aria-disabled='true']:not(.loading) {
        cursor: not-allowed;
        background: var(--baroni-button-disabled-background);
        border-color: var(--baroni-button-disabled-border);
        color: var(--baroni-button-disabled-text);
      }
      :host([variant='link'][disabled]) [part='control'],
      :host([variant='link']) [part='control'][aria-disabled='true']:not(.loading) {
        background: none;
        border: 0;
      }
      .loading { cursor: progress; }

      [part='label'] { display: inline-flex; align-items: center; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; }
      :host([icon-only]) [part='label'] { display: none; }
      .icon { display: inline-flex; flex: none; }
      ::slotted(*) { flex: none; }
      baroni-icon { --baroni-icon-color: currentColor; }
      .content { display: contents; }
      /* opacity, not visibility, so the text stays in the accessible name */
      .loading .content > * { opacity: 0; }

      [part='spinner'] {
        position: absolute;
        inset: 0;
        margin: auto;
        inline-size: var(--_icon);
        block-size: var(--_icon);
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        /* A progress indicator is essential motion, so it keeps turning with reduced motion, only slower. */
        animation: spin 750ms linear infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'] { animation-duration: 1500ms; }
      }
      @keyframes spin { to { transform: rotate(360deg); } }

      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];

  constructor() {
    super();
    this.variant = 'primary';
    this.size = 'md';
    this.type = 'submit';
    this.disabled = false;
    this.loading = false;
    this.loadingLabel = 'Loading';
    this.iconStart = '';
    this.iconEnd = '';
    this.iconOnly = false;
    this.label = '';
    this.fullWidth = false;
    this.formDisabled = false;
    this.#internals = this.attachInternals();
    // Registered first, so it runs before listeners the page adds to the host.
    this.addEventListener('click', this.#guardClick, { capture: true });
  }

  /** The form this button belongs to, if any. */
  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }

  /** Called by the browser when a parent `<fieldset disabled>` changes. */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  get #inactive(): boolean {
    return this.disabled || this.formDisabled || this.loading;
  }

  #guardClick = (event: Event): void => {
    if (this.#inactive) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  #onClick = (): void => {
    if (this.#inactive || this.href) return;
    const form = this.#internals.form;
    if (!form) return;
    if (this.type === 'submit') form.requestSubmit();
    else if (this.type === 'reset') form.reset();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.iconOnly && !this.label && changed.has('label') && typeof console !== 'undefined') {
      console.warn('<baroni-button icon-only> needs a label for assistive technology.', this);
    }
  }

  #icon(name: string, slot: 'start' | 'end') {
    return html`<slot name=${slot}>${name ? html`<span class="icon"><baroni-icon name=${name} size="inherit" style="font-size:var(--_icon)"></baroni-icon></span>` : nothing}</slot>`;
  }

  protected override render() {
    const disabled = this.disabled || this.formDisabled;
    const content = html`<span class="content">
        ${this.#icon(this.iconStart, 'start')}
        <span part="label"><slot></slot></span>
        ${this.#icon(this.iconEnd, 'end')}
      </span>
      ${this.loading ? html`<span part="spinner" aria-hidden="true"></span><span class="sr-only">${this.loadingLabel}</span>` : nothing}`;
    const label = this.label || nothing;

    if (this.href) {
      return html`<a
        part="control"
        class=${this.loading ? 'loading' : ''}
        href=${disabled ? nothing : this.href}
        target=${this.target ?? nothing}
        rel=${this.rel ?? (this.target === '_blank' ? 'noopener noreferrer' : nothing)}
        download=${this.download ?? nothing}
        role=${disabled ? 'link' : nothing}
        aria-disabled=${disabled || this.loading ? 'true' : nothing}
        aria-busy=${this.loading ? 'true' : nothing}
        aria-label=${label}
        tabindex=${disabled ? '-1' : nothing}
        >${content}</a
      >`;
    }
    return html`<button
      part="control"
      class=${this.loading ? 'loading' : ''}
      type="button"
      ?disabled=${disabled}
      aria-disabled=${this.loading ? 'true' : nothing}
      aria-busy=${this.loading ? 'true' : nothing}
      aria-label=${label}
      @click=${this.#onClick}
    >
      ${content}
    </button>`;
  }
}

defineElement('baroni-button', BaroniButton);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-button': BaroniButton;
  }
}
