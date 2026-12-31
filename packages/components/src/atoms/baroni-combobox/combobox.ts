import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { optionDisabled, optionGroup, renderGrouped, optionGroupStyles } from '../../shared/option-groups.js';
import '../baroni-icon/icon.js';
import '../baroni-spinner/spinner.js';

export type ComboboxSize = 'sm' | 'md' | 'lg';

/** One option returned by `loadOptions`. */
export interface ComboboxLoadedOption {
  value: string;
  label?: string;
  disabled?: boolean;
  /** Group label, like an <optgroup>. */
  group?: string;
}

/** Loads the options for the typed text. Abort work when `signal` fires: a newer query replaced this one. */
export type ComboboxLoader = (query: string, signal: AbortSignal) => Promise<ComboboxLoadedOption[]>;

interface Option {
  value: string;
  label: string;
  disabled: boolean;
  /** Label of the option's <optgroup>, or ''. */
  group: string;
}

let nextId = 0;

/** Lowercase and without accents, so "sao" finds "São Paulo". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * `<baroni-combobox>` is a text field with a list of options that filters as people type.
 * Put `<option>` elements inside it, like a select.
 *
 * @summary Text field that filters a list of options as you type (WAI-ARIA combobox with listbox). Form-associated.
 *
 * @attr label - Visible label. Required: placeholder is never the label.
 * @attr value - Value of the selected option (or the typed text with allow-custom).
 * @attr name - Name used when the form is submitted.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode.
 * @attr placeholder - Hint shown in the empty field. Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - An option must be selected. Adds a marker to the label.
 * @attr disabled - Not changeable, not focusable, not submitted.
 * @attr allow-custom - Accepts text that matches no option; the typed text becomes the value.
 * @attr empty-label - Message shown when nothing matches. Default "No results" (translate it).
 * @attr toggle-label - Accessible name of the button that opens the list. Default "Show options" (translate it).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 * @attr load-delay - With loadOptions: pause after typing before loading, in milliseconds. Default 250.
 * @attr loading-label - Shown and announced while options load. Default "Loading…" (translate it).
 * @attr load-error-label - Shown and announced when loading fails. Default "Could not load options." (translate it).
 * @attr results-label - Template announced after typing; `{count}` is replaced. Default "{count} results" (translate it).
 *
 * @slot - `<option>` elements (value, text, disabled), optionally inside `<optgroup label>`. They are read, not rendered.
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the input and the toggle button.
 * @csspart control - The native `<input>` (role=combobox).
 * @csspart toggle - The button that opens and closes the list.
 * @csspart listbox - The list of options (role=listbox), in the top layer.
 * @csspart option - Each option.
 * @csspart group - A group of options (role=group), from an `<optgroup>`.
 * @csspart group-label - The visible label of a group.
 * @csspart loading - The loading row (spinner and loading-label), with loadOptions.
 * @csspart empty - The no-results message.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While typing (native, composed).
 * @fires change - When the value changes: an option is chosen, the field is cleared, or custom text is committed.
 */
export class BaroniCombobox extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    value: {},
    name: { reflect: true },
    size: { reflect: true },
    placeholder: {},
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    allowCustom: { type: Boolean, attribute: 'allow-custom' },
    emptyLabel: { attribute: 'empty-label' },
    toggleLabel: { attribute: 'toggle-label' },
    requiredLabel: { attribute: 'required-label' },
    resultsLabel: { attribute: 'results-label' },
    loadOptions: { attribute: false },
    loadDelay: { type: Number, attribute: 'load-delay' },
    loadingLabel: { attribute: 'loading-label' },
    loadErrorLabel: { attribute: 'load-error-label' },
    _loading: { state: true },
    _loadError: { state: true },
    formDisabled: { state: true },
    _options: { state: true },
    _open: { state: true },
    _query: { state: true },
    _active: { state: true },
    _text: { state: true },
    _status: { state: true },
  };

  declare label: string;
  declare value: string;
  declare name: string;
  declare size: ComboboxSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare allowCustom: boolean;
  declare emptyLabel: string;
  declare toggleLabel: string;
  declare requiredLabel: string;
  declare resultsLabel: string;
  /**
   * Loads options from your code (for example a server search) instead of reading `<option>` children.
   * Called with the typed text ('' when the list opens) and an AbortSignal; return the matching options.
   * The returned options are shown as they are, without filtering.
   */
  declare loadOptions: ComboboxLoader | null;
  declare loadDelay: number;
  declare loadingLabel: string;
  declare loadErrorLabel: string;
  declare _loading: boolean;
  declare _loadError: boolean;
  declare formDisabled: boolean;
  declare _options: Option[];
  declare _open: boolean;
  /** Text typed since the field took focus; null = not filtering (show every option). */
  declare _query: string | null;
  declare _active: number;
  /** Text in the input. */
  declare _text: string;
  declare _status: string;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-combobox-${nextId++}`;
  #defaultValue = '';
  #observer?: MutationObserver;

  static override styles = [
    BaroniElement.baseStyles,
    optionGroupStyles,
    css`
      :host {
        --_height: var(--baroni-input-height-md);
        --_icon: var(--baroni-input-icon-size-md);
        --_padding: var(--baroni-input-padding-inline-md);
        --_font-size: var(--baroni-input-font-size-md);
        --_line-height: var(--baroni-input-line-height-md);
        --_border: var(--baroni-input-color-border);
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      :host([size='sm']) {
        --_height: var(--baroni-input-height-sm);
        --_icon: var(--baroni-input-icon-size-sm);
        --_padding: var(--baroni-input-padding-inline-sm);
        --_font-size: var(--baroni-input-font-size-sm);
        --_line-height: var(--baroni-input-line-height-sm);
      }
      :host([size='lg']) {
        --_height: var(--baroni-input-height-lg);
        --_icon: var(--baroni-input-icon-size-lg);
        --_padding: var(--baroni-input-padding-inline-lg);
        --_font-size: var(--baroni-input-font-size-lg);
        --_line-height: var(--baroni-input-line-height-lg);
      }
      :host([error-text]:not([error-text=''])) {
        --_border: var(--baroni-input-color-border-invalid);
      }
      [part='label'] {
        color: var(--baroni-input-color-label);
        font-size: var(--baroni-input-label-font-size);
        line-height: var(--baroni-input-label-line-height);
        font-weight: var(--baroni-input-label-font-weight);
      }
      .marker {
        color: var(--baroni-input-color-error);
      }
      [part='field'] {
        display: flex;
        align-items: center;
        block-size: var(--_height);
        border: var(--baroni-input-border-width) solid var(--_border);
        border-radius: var(--baroni-input-radius);
        background: var(--baroni-input-color-background);
        color: var(--baroni-input-color-text);
        anchor-name: --baroni-combobox-field;
        transition-property: border-color, box-shadow;
        transition-duration: var(--baroni-motion-duration-sm);
        transition-timing-function: var(--baroni-motion-easing-standard);
      }
      [part='field']:focus-within {
        border-color: var(--baroni-input-color-border-focus);
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      :host([disabled]) [part='field'] {
        background: var(--baroni-input-color-background-disabled);
        color: var(--baroni-input-color-text-disabled);
      }
      [part='control'] {
        flex: 1 1 auto;
        min-inline-size: 0;
        align-self: stretch;
        margin: 0;
        padding: 0;
        padding-inline-start: var(--_padding);
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        font-size: var(--_font-size);
        line-height: var(--_line-height);
        outline: none;
      }
      [part='control']::placeholder {
        color: var(--baroni-input-color-placeholder);
      }
      [part='control']:disabled {
        cursor: not-allowed;
      }
      [part='toggle'] {
        all: unset;
        display: inline-grid;
        place-items: center;
        flex: none;
        align-self: stretch;
        padding-inline: var(--baroni-input-gap) var(--_padding);
        color: var(--baroni-input-color-icon);
        font-size: var(--_icon);
        cursor: pointer;
      }
      [part='toggle'] baroni-icon {
        transition: transform var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      :host([data-open]) [part='toggle'] baroni-icon {
        transform: rotate(180deg);
      }
      :host([disabled]) [part='toggle'] {
        color: var(--baroni-input-color-text-disabled);
        cursor: not-allowed;
      }

      [part='listbox'] {
        position: fixed;
        position-anchor: --baroni-combobox-field;
        position-area: block-end span-inline-end;
        position-try-fallbacks: flip-block;
        inset: auto;
        margin: 0;
        margin-block: var(--baroni-menu-offset);
        box-sizing: border-box;
        inline-size: anchor-size(inline);
        max-block-size: min(20em, calc(100vh - 2 * var(--baroni-menu-viewport-margin))); /* about 10 options */
        overflow: auto;
        padding: var(--baroni-menu-padding);
        border: var(--baroni-menu-border-width) solid var(--baroni-menu-border-default);
        border-radius: var(--baroni-menu-radius);
        background: var(--baroni-menu-background-default);
        box-shadow: var(--baroni-elevation-md);
        font-family: var(--baroni-font-family-sans);
      }
      [part='option'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-menu-item-gap);
        min-block-size: var(--baroni-menu-item-height);
        padding-inline: var(--baroni-menu-item-padding-inline);
        border-radius: var(--baroni-menu-item-radius);
        color: var(--baroni-menu-item-text-default);
        font-size: var(--baroni-menu-item-font-size);
        line-height: var(--baroni-menu-item-line-height);
        cursor: pointer;
        user-select: none;
      }
      [part='option'] .text {
        flex: 1;
        min-inline-size: 0;
      }
      [part='option'] mark {
        background: none;
        color: var(--baroni-combobox-text-match);
        font-weight: var(--baroni-combobox-match-font-weight);
      }
      [part='option'][data-active] {
        background: var(--baroni-combobox-option-background-active);
      }
      [part='option'][aria-disabled='true'],
      [part='option'][aria-disabled='true'] mark {
        color: var(--baroni-menu-item-text-disabled);
        cursor: not-allowed;
      }
      [part='option'] baroni-icon {
        --baroni-icon-color: var(--baroni-combobox-option-indicator-selected);
        font-size: var(--baroni-menu-item-icon-size);
        visibility: hidden;
      }
      [part='option'][aria-selected='true'] baroni-icon {
        visibility: visible;
      }
      [part='loading'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-menu-item-gap);
        padding-block: var(--baroni-space-xs);
        padding-inline: var(--baroni-menu-item-padding-inline);
        color: var(--baroni-combobox-text-empty);
        font-size: var(--baroni-menu-item-font-size);
        line-height: var(--baroni-menu-item-line-height);
      }
      [part='empty'] {
        padding-block: var(--baroni-space-xs);
        padding-inline: var(--baroni-menu-item-padding-inline);
        color: var(--baroni-combobox-text-empty);
        font-size: var(--baroni-menu-item-font-size);
        line-height: var(--baroni-menu-item-line-height);
      }
      @media (forced-colors: active) {
        [part='option'][data-active] {
          outline: var(--baroni-border-width-md) solid Highlight;
        }
      }

      [part='help'],
      [part='error'] {
        margin: 0;
        font-size: var(--baroni-input-help-font-size);
        line-height: var(--baroni-input-help-line-height);
      }
      [part='help'] {
        color: var(--baroni-input-color-help);
      }
      [part='error'] {
        display: flex;
        gap: var(--baroni-input-gap);
        color: var(--baroni-input-color-error);
      }
      [part='error'] baroni-icon {
        font-size: var(--baroni-input-icon-size-sm); margin-block: calc((var(--baroni-input-help-line-height) - var(--baroni-input-icon-size-sm)) / 2);
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.name = '';
    this.size = 'md';
    this.placeholder = '';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.allowCustom = false;
    this.emptyLabel = 'No results';
    this.toggleLabel = 'Show options';
    this.requiredLabel = 'required';
    this.resultsLabel = '{count} results';
    this.loadOptions = null;
    this.loadDelay = 250;
    this.loadingLabel = 'Loading…';
    this.loadErrorLabel = 'Could not load options.';
    this._loading = false;
    this._loadError = false;
    this.formDisabled = false;
    this._options = [];
    this._open = false;
    this._query = null;
    this._active = -1;
    this._text = '';
    this._status = '';
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue = this.getAttribute('value') ?? '';
    this.#readOptions();
    this.#observer = new MutationObserver(() => this.#readOptions());
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    clearTimeout(this.#loadTimer);
    this.#loadAbort?.abort();
  }

  get form(): HTMLFormElement | null {
    return this.#internals.form;
  }
  get validity(): ValidityState {
    return this.#internals.validity;
  }
  get validationMessage(): string {
    return this.#internals.validationMessage;
  }
  checkValidity(): boolean {
    return this.#internals.checkValidity();
  }
  reportValidity(): boolean {
    return this.#internals.reportValidity();
  }
  formResetCallback(): void {
    this.value = this.#defaultValue;
    this.#close();
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }
  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Labels of every option seen, so the chosen value keeps its label when the loaded options change. */
  readonly #labels = new Map<string, string>();
  #loadTimer: ReturnType<typeof setTimeout> | undefined;
  #loadAbort: AbortController | null = null;
  /** Query of the last load that finished, or null before the first one. */
  #loadedQuery: string | null = null;

  /** Loads options for `query` after `delay` ms, cancelling any load still running. */
  #load(query: string, delay = this.loadDelay): void {
    const loader = this.loadOptions;
    if (!loader) return;
    clearTimeout(this.#loadTimer);
    this.#loadAbort?.abort();
    this._loading = true;
    this._loadError = false;
    this._status = this.loadingLabel;
    this.#loadTimer = setTimeout(async () => {
      const abort = new AbortController();
      this.#loadAbort = abort;
      try {
        const found = await loader(query, abort.signal);
        if (abort.signal.aborted) return;
        const opts: Option[] = (found ?? []).map((o) => ({
          value: String(o.value),
          label: String(o.label ?? o.value),
          disabled: !!o.disabled,
          group: o.group ?? '',
        }));
        for (const o of opts) this.#labels.set(o.value, o.label);
        this._options = opts;
        this.#loadedQuery = query;
        this._loading = false;
        const i = query ? opts.findIndex((o) => !o.disabled) : opts.findIndex((o) => o.value === this.value && !o.disabled);
        this._active = this._open ? i : -1;
        this._status = opts.length ? this.resultsLabel.replace('{count}', String(opts.length)) : this.emptyLabel;
      } catch (err) {
        if (abort.signal.aborted) return;
        this._loading = false;
        this._loadError = true;
        this._options = [];
        this._active = -1;
        this._status = this.loadErrorLabel;
      }
    }, Math.max(0, delay || 0));
  }

  #readOptions(): void {
    if (this.loadOptions && this.#loadedQuery !== null) return; // loaded options win over <option> children
    this._options = [...this.querySelectorAll('option')].map((o) => ({
      value: o.value,
      label: (o.textContent ?? '').replace(/\s+/g, ' ').trim(),
      disabled: optionDisabled(o),
      group: optionGroup(o),
    }));
  }

  /** The label of the selected option, or the value itself (custom text). */
  #labelFor(value: string): string {
    if (!value) return '';
    return this._options.find((o) => o.value === value)?.label ?? this.#labels.get(value) ?? (this.allowCustom ? value : '');
  }

  get #filtered(): Option[] {
    if (this.loadOptions || this._query === null || this._query === '') return this._options;
    const q = fold(this._query);
    return this._options.filter((o) => fold(o.label).includes(q));
  }

  get #off(): boolean {
    return this.disabled || this.formDisabled;
  }

  get #input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  #listbox(): HTMLElement | null {
    return this.renderRoot?.querySelector('[part="listbox"]') ?? null;
  }

  #openList(active: 'selected' | 'first' | 'last' | 'keep' = 'selected'): void {
    if (this.#off) return;
    this._open = true;
    if (this.loadOptions && (this.#loadedQuery === null || this.#loadedQuery !== (this._query ?? ''))) this.#load(this._query ?? '', 0);
    const list = this.#filtered;
    const enabled = (i: number) => i >= 0 && !list[i]?.disabled;
    if (active === 'selected') {
      const i = list.findIndex((o) => o.value === this.value);
      this._active = enabled(i) ? i : -1;
    } else if (active === 'first') this._active = list.findIndex((o) => !o.disabled);
    else if (active === 'last') this._active = list.map((o) => o.disabled).lastIndexOf(false);
  }

  #close(): void {
    this._open = false;
    this._active = -1;
    this._query = null;
    this._text = this.#labelFor(this.value);
  }

  #commit(value: string): void {
    const changed = value !== this.value;
    this.value = value;
    this._query = null;
    this._text = this.#labelFor(value);
    this._open = false;
    this._active = -1;
    if (changed) this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #move(step: number): void {
    const list = this.#filtered;
    if (!list.some((o) => !o.disabled)) return;
    let i = this._active;
    for (let n = 0; n < list.length; n++) {
      i = (i + step + list.length) % list.length;
      if (i < 0) i = list.length - 1;
      if (!list[i].disabled) break;
    }
    this._active = i;
  }

  #onInput = (e: Event): void => {
    this._text = (e.target as HTMLInputElement).value;
    this._query = this._text;
    this._open = true;
    if (this.loadOptions) {
      this.#load(this._text);
      return;
    }
    const list = this.#filtered;
    this._active = this._text ? list.findIndex((o) => !o.disabled) : -1;
    const count = list.length;
    this._status = count ? this.resultsLabel.replace('{count}', String(count)) : this.emptyLabel;
  };

  #onKeyDown = (e: KeyboardEvent): void => {
    if (this.#off) return;
    const list = this.#filtered;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this._open) this.#openList(e.altKey ? 'keep' : this.value ? 'selected' : 'first');
        else if (!e.altKey) this.#move(1);
        if (this._open && this._active < 0 && !e.altKey) this._active = list.findIndex((o) => !o.disabled);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this._open) this.#openList(this.value ? 'selected' : 'last');
        else this.#move(-1);
        if (this._active < 0) this._active = list.map((o) => o.disabled).lastIndexOf(false);
        break;
      case 'Enter':
        if (this._open && this._active >= 0 && list[this._active]) {
          e.preventDefault();
          this.#commit(list[this._active].value);
        } else if (this._open) {
          e.preventDefault();
          this.#finishTyping();
        }
        break;
      case 'Escape':
        if (this._open) {
          e.preventDefault();
          this.#close();
        } else if (this._text || this.value) {
          e.preventDefault();
          this.#commit('');
        }
        break;
      default:
    }
  };

  /** Leaving the field: keep custom text when allowed, clear when emptied, otherwise restore the selection. */
  #finishTyping(): void {
    if (this._query === null) {
      this.#close();
      return;
    }
    const text = this._text.trim();
    if (!text) {
      this.#commit('');
      return;
    }
    const exact = this._options.find((o) => !o.disabled && fold(o.label) === fold(text));
    if (exact) this.#commit(exact.value);
    else if (this.allowCustom) this.#commit(text);
    else this.#close();
  }

  #onFocusOut = (e: FocusEvent): void => {
    if (this.renderRoot.contains(e.relatedTarget as Node)) return;
    this.#finishTyping();
  };

  #onToggle = (): void => {
    if (this.#off) return;
    if (this._open) this.#close();
    else {
      this._query = null;
      this.#openList();
    }
    this.#input?.focus();
  };

  #onOptionDown = (e: PointerEvent): void => {
    e.preventDefault(); // keep focus in the input
  };

  #onOptionClick = (e: MouseEvent): void => {
    const el = (e.target as Element).closest<HTMLElement>('[part="option"]');
    if (!el || el.getAttribute('aria-disabled') === 'true') return;
    const opt = this.#filtered[Number(el.dataset.index)];
    if (opt) this.#commit(opt.value);
  };

  #onOptionMove = (e: PointerEvent): void => {
    const el = (e.target as Element).closest<HTMLElement>('[part="option"]');
    if (el && el.getAttribute('aria-disabled') !== 'true') this._active = Number(el.dataset.index);
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-combobox> needs a label.', this);
    }
    if ((changed.has('value') || changed.has('_options')) && this._query === null) this._text = this.#labelFor(this.value);
    if (changed.has('_open') && !this._open) this._status = '';
  }

  protected override updated(changed: PropertyValues<this>): void {
    const input = this.#input;
    const list = this.#listbox();
    if (list && changed.has('_open')) {
      if (this._open && !list.matches(':popover-open')) list.showPopover();
      if (!this._open && list.matches(':popover-open')) list.hidePopover();
      this.toggleAttribute('data-open', this._open);
    }
    if (changed.has('_active') && this._active >= 0) {
      list?.querySelector(`[data-index="${this._active}"]`)?.scrollIntoView({ block: 'nearest' });
    }
    if (!input) return;
    this.#internals.setFormValue(this.#off ? null : this.value || null);
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (this.required && !this.value) this.#internals.setValidity({ valueMissing: true }, 'Choose one of the options.', input);
    else this.#internals.setValidity({});
  }

  #highlight(label: string) {
    const q = this._query ? fold(this._query) : '';
    if (!q) return label;
    const i = fold(label).indexOf(q);
    if (i < 0) return label;
    // fold() keeps one code unit per letter for Latin text, so indexes line up with the original label.
    return html`${label.slice(0, i)}<mark>${label.slice(i, i + q.length)}</mark>${label.slice(i + q.length)}`;
  }

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean).join(' ');
    const list = this.#filtered;
    const active = this._open && this._active >= 0 ? `${id}-opt-${this._active}` : '';
    return html`
      <label part="label" for=${id}
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</label
      >
      <div part="field" @focusout=${this.#onFocusOut}>
        <input
          part="control"
          id=${id}
          type="text"
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-expanded=${this._open ? 'true' : 'false'}
          aria-controls="${id}-listbox"
          aria-activedescendant=${active || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-describedby=${describedBy || nothing}
          aria-required=${this.required ? 'true' : nothing}
          placeholder=${this.placeholder || nothing}
          .value=${this._text}
          ?disabled=${this.#off}
          @input=${this.#onInput}
          @keydown=${this.#onKeyDown}
          @click=${() => !this._open && this.#openList()}
        />
        <button part="toggle" type="button" tabindex="-1" aria-label=${this.toggleLabel} aria-expanded=${this._open ? 'true' : 'false'} aria-controls="${id}-listbox" ?disabled=${this.#off} @click=${this.#onToggle}>
          <baroni-icon name="chevron-down" size="inherit"></baroni-icon>
        </button>
        <div
          part="listbox"
          id="${id}-listbox"
          role="listbox"
          aria-label=${this.label}
          aria-busy=${this._loading ? 'true' : nothing}
          popover="manual"
          tabindex="-1"
          @pointerdown=${this.#onOptionDown}
          @click=${this.#onOptionClick}
          @pointermove=${this.#onOptionMove}
        >
          ${renderGrouped(
            list,
            id,
            (o, i) => html`<div
              part="option"
              id="${id}-opt-${i}"
              role="option"
              data-index=${i}
              aria-selected=${o.value === this.value ? 'true' : 'false'}
              aria-disabled=${o.disabled ? 'true' : nothing}
              ?data-active=${i === this._active}
            >
              <span class="text">${this.#highlight(o.label)}</span><baroni-icon name="check-circle" size="inherit"></baroni-icon>
            </div>`,
          )}
          ${this._loading
            ? html`<div part="loading"><baroni-spinner size="xs" aria-hidden="true"></baroni-spinner>${this.loadingLabel}</div>`
            : this._loadError
              ? html`<div part="empty">${this.loadErrorLabel}</div>`
              : list.length
                ? nothing
                : html`<div part="empty">${this.emptyLabel}</div>`}
        </div>
      </div>
      <div class="sr-only" role="status">${this._status}</div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-combobox', BaroniCombobox);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-combobox': BaroniCombobox;
  }
}
