import { css, html, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { BaroniSegment } from '../../atoms/baroni-segment/segment.js';

export type SegmentedControlSize = 'sm' | 'md' | 'lg';

/**
 * `<baroni-segmented-control>` picks one of a few mutually exclusive options, shown side by side.
 *
 * @summary Single choice among 2 to 5 options in a row (role=radiogroup), form-associated.
 *
 * @attr label - Accessible name of the group (required; there is no visible label).
 * @attr value - Value of the selected segment. Reflects. Default: the first segment that is not disabled.
 * @attr name - Form field name.
 * @attr size - `sm`, `md` (default) or `lg`, on the control heights (density applies).
 * @attr full-width - Fills its container; segments share the width.
 * @attr disabled - Disables every segment.
 *
 * @slot - `baroni-segment` elements.
 *
 * @csspart base - The track (role=radiogroup).
 *
 * @fires change - After the user selects another segment (bubbles). Read `value`.
 */
export class BaroniSegmentedControl extends BaroniElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    value: { reflect: true },
    name: { reflect: true },
    size: { reflect: true },
    fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
    disabled: { type: Boolean, reflect: true },
    formDisabled: { state: true },
  };

  declare label: string;
  declare value: string;
  declare name: string;
  declare size: SegmentedControlSize;
  declare fullWidth: boolean;
  declare disabled: boolean;
  declare formDisabled: boolean;

  readonly #internals: ElementInternals;
  #defaultValue = '';

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_segmented-height: var(--baroni-segmented-height-md);
        --_segmented-padding: var(--baroni-segmented-padding-inline-md);
        --_segmented-font-size: var(--baroni-segmented-font-size-md);
        --_segmented-line-height: var(--baroni-segmented-line-height-md);
        display: inline-flex;
        max-inline-size: 100%;
        vertical-align: middle;
      }
      :host([size='sm']) {
        --_segmented-height: var(--baroni-segmented-height-sm);
        --_segmented-padding: var(--baroni-segmented-padding-inline-sm);
        --_segmented-font-size: var(--baroni-segmented-font-size-sm);
        --_segmented-line-height: var(--baroni-segmented-line-height-sm);
      }
      :host([size='lg']) {
        --_segmented-height: var(--baroni-segmented-height-lg);
        --_segmented-padding: var(--baroni-segmented-padding-inline-lg);
        --_segmented-font-size: var(--baroni-segmented-font-size-lg);
        --_segmented-line-height: var(--baroni-segmented-line-height-lg);
      }
      :host([full-width]) {
        display: flex;
      }
      [part='base'] {
        display: flex;
        flex: 1;
        align-items: center;
        gap: var(--baroni-segmented-gap);
        min-inline-size: 0;
        block-size: var(--_segmented-height);
        padding: var(--baroni-segmented-track-padding);
        border: var(--baroni-segmented-border-width) solid var(--baroni-segmented-border-default);
        border-radius: var(--baroni-segmented-radius);
        background: var(--baroni-segmented-background-default);
        overflow-x: auto;
        scrollbar-width: none;
      }
      :host([full-width]) ::slotted(baroni-segment) {
        flex: 1 1 0;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.name = '';
    this.size = 'md';
    this.fullWidth = false;
    this.disabled = false;
    this.formDisabled = false;
    this.#internals = this.attachInternals();
  }

  #observer = new MutationObserver(() => this.#sync());

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue = this.getAttribute('value') ?? '';
    this.#observer.observe(this, { subtree: true, attributes: true, attributeFilter: ['value', 'disabled'] });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer.disconnect();
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  formResetCallback(): void {
    this.value = this.#defaultValue;
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  get segments(): BaroniSegment[] {
    return [...this.children].filter((c): c is BaroniSegment => c instanceof BaroniSegment);
  }

  get #off(): boolean {
    return this.disabled || this.formDisabled;
  }

  #enabled(): BaroniSegment[] {
    return this.#off ? [] : this.segments.filter((s) => !s.disabled);
  }

  #sync(): void {
    const segments = this.segments;
    const enabled = this.segments.filter((s) => !s.disabled);
    if (!segments.some((s) => s.value === this.value && !s.disabled)) {
      const first = enabled[0]?.value ?? '';
      if (this.value !== first) {
        this.value = first;
        return; // updated() runs #sync again
      }
    }
    for (const s of segments) {
      const sel = s.value === this.value && this.value !== '';
      s.checked = sel;
      s.tabIndex = sel && !this.#off ? 0 : -1;
      s.toggleAttribute('data-group-disabled', this.#off);
    }
    this.#internals.setFormValue(this.value && !this.disabled ? this.value : null);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-segmented-control> needs a label.', this);
    }
  }

  override updated(): void {
    this.#sync();
  }

  #select(s: BaroniSegment): void {
    if (s.disabled || this.#off || s.value === this.value) return;
    this.value = s.value;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #onClick = (e: MouseEvent): void => {
    const s = (e.target as Element).closest('baroni-segment');
    if (!(s instanceof BaroniSegment) || s.parentElement !== this || s.disabled || this.#off) return;
    this.#select(s);
    s.focus();
  };

  #onKeyDown = (e: KeyboardEvent): void => {
    const s = (e.target as Element).closest('baroni-segment');
    if (!(s instanceof BaroniSegment) || s.parentElement !== this) return;
    if (e.key === ' ') {
      e.preventDefault();
      this.#select(s);
      return;
    }
    const rtl = getComputedStyle(this).direction === 'rtl';
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    if (!(e.key in steps)) return;
    const enabled = this.#enabled();
    if (!enabled.length) return;
    e.preventDefault();
    const i = enabled.indexOf(s);
    const next = enabled[(Math.max(i, 0) + steps[e.key] + enabled.length) % enabled.length];
    this.#select(next);
    next.focus();
  };

  override render() {
    return html`<div
      part="base"
      role="radiogroup"
      aria-label=${this.label}
      aria-disabled=${this.#off ? 'true' : 'false'}
      @click=${this.#onClick}
      @keydown=${this.#onKeyDown}
    >
      <slot @slotchange=${() => this.#sync()}></slot>
    </div>`;
  }
}

defineElement('baroni-segmented-control', BaroniSegmentedControl);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-segmented-control': BaroniSegmentedControl;
  }
}
