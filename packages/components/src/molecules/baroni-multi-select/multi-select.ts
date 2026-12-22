import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { optionDisabled, optionGroup, renderGrouped } from '../../shared/option-groups.js';
import { BaroniCombobox } from '../../atoms/baroni-combobox/combobox.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-tag/tag.js';

export type MultiSelectSize = 'sm' | 'md' | 'lg';

interface Option {
  value: string;
  label: string;
  disabled: boolean;
  /** Label of the option's <optgroup>, or ''. */
  group: string;
  selected: boolean;
}

let nextId = 0;

/** Lowercase and without accents, so "sao" finds "São Paulo". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * `<baroni-multi-select>` picks several options from a list that filters as people type. Chosen options show as
 * removable tags inside the field. Put `<option>` elements inside it; `selected` options start chosen.
 *
 * @summary Combobox for several values: filters as you type, chosen options become removable tags. Form-associated.
 *
 * @attr label - Visible label. Required: placeholder is never the label.
 * @attr name - Name used when the form is submitted; each chosen value is one entry with this name.
 * @attr size - `sm`, `md` (default) or `lg`. Heights follow the density mode; the field grows when tags wrap.
 * @attr placeholder - Hint shown while nothing is chosen. Not a replacement for the label.
 * @attr help-text - Hint shown under the field and linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr required - At least one option must be chosen. Adds a marker to the label.
 * @attr disabled - Not changeable, not focusable, not submitted.
 * @attr empty-label - Message shown when nothing matches. Default "No results" (translate it).
 * @attr toggle-label - Accessible name of the button that opens the list. Default "Show options" (translate it).
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 * @attr results-label - Template announced after typing; `{count}` is replaced. Default "{count} results" (translate it).
 * @attr selected-label - Start of the field description that lists the chosen options. Default "Selected:" (translate it).
 * @attr added-label - Template announced when an option is chosen; `{option}` is replaced. Default "{option} added" (translate it).
 * @attr removed-label - Template announced when an option is removed; `{option}` is replaced. Default "{option} removed" (translate it).
 * @attr remove-label - Start of each tag's remove button name. Default "Remove" (translate it).
 *
 * @slot - `<option>` elements (value, text, disabled, selected), optionally inside `<optgroup label>`. They are read, not rendered.
 *
 * @csspart label - The `<label>`.
 * @csspart field - The box around the tags, the input and the toggle button.
 * @csspart tags - The list of chosen-option tags.
 * @csspart tag - Each tag (a baroni-tag).
 * @csspart control - The native `<input>` (role=combobox).
 * @csspart toggle - The button that opens and closes the list.
 * @csspart listbox - The list of options (role=listbox, multiselectable), in the top layer.
 * @csspart option - Each option.
 * @csspart group - A group of options (role=group), from an `<optgroup>`.
 * @csspart group-label - The visible label of a group.
 * @csspart empty - The no-results message.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires input - While typing (native, composed).
 * @fires change - When the chosen options change.
 */
export class BaroniMultiSelect extends BaroniElement {
  static formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...BaroniElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    label: {},
    values: { attribute: false },
    name: { reflect: true },
    size: { reflect: true },
    placeholder: {},
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    emptyLabel: { attribute: 'empty-label' },
    toggleLabel: { attribute: 'toggle-label' },
    requiredLabel: { attribute: 'required-label' },
    resultsLabel: { attribute: 'results-label' },
    selectedLabel: { attribute: 'selected-label' },
    addedLabel: { attribute: 'added-label' },
    removedLabel: { attribute: 'removed-label' },
    removeLabel: { attribute: 'remove-label' },
    formDisabled: { state: true },
    _options: { state: true },
    _open: { state: true },
    _text: { state: true },
    _active: { state: true },
    _status: { state: true },
  };

  declare label: string;
  /** Values of the chosen options, in the order they were chosen. */
  declare values: string[];
  declare name: string;
  declare size: MultiSelectSize;
  declare placeholder: string;
  declare helpText: string;
  declare errorText: string;
  declare required: boolean;
  declare disabled: boolean;
  declare emptyLabel: string;
  declare toggleLabel: string;
  declare requiredLabel: string;
  declare resultsLabel: string;
  declare selectedLabel: string;
  declare addedLabel: string;
  declare removedLabel: string;
  declare removeLabel: string;
  declare formDisabled: boolean;
  declare _options: Option[];
  declare _open: boolean;
  declare _text: string;
  declare _active: number;
  declare _status: string;

  readonly #internals: ElementInternals;
  readonly #id = `baroni-multi-select-${nextId++}`;
  #defaults: string[] | null = null;
  #observer?: MutationObserver;

  static override styles = [
    ...BaroniCombobox.styles,
    css`
      [part='field'] {
        flex-wrap: wrap;
        gap: var(--baroni-multi-select-gap);
        block-size: auto;
        min-block-size: var(--_height);
        padding-block: var(--baroni-multi-select-padding-block);
        padding-inline-start: var(--baroni-multi-select-padding-block);
        box-sizing: border-box;
        anchor-name: --baroni-multi-select-field;
      }
      [part='listbox'] {
        position-anchor: --baroni-multi-select-field;
      }
      [part='tags'] {
        display: contents;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      [part='tags'] li {
        display: flex;
      }
      [part='control'] {
        flex: 1 0 8ch;
        padding-inline-start: calc(var(--_padding) - var(--baroni-multi-select-padding-block));
      }
      [part='toggle'] {
        align-self: center;
      }
      .described {
        display: none;
      }
    `,
  ];

  constructor() {
    super();
    this.label = '';
    this.values = [];
    this.name = '';
    this.size = 'md';
    this.placeholder = '';
    this.helpText = '';
    this.errorText = '';
    this.required = false;
    this.disabled = false;
    this.emptyLabel = 'No results';
    this.toggleLabel = 'Show options';
    this.requiredLabel = 'required';
    this.resultsLabel = '{count} results';
    this.selectedLabel = 'Selected:';
    this.addedLabel = '{option} added';
    this.removedLabel = '{option} removed';
    this.removeLabel = 'Remove';
    this.formDisabled = false;
    this._options = [];
    this._open = false;
    this._text = '';
    this._active = -1;
    this._status = '';
    this.#internals = this.attachInternals();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#readOptions();
    this.#observer = new MutationObserver(() => this.#readOptions());
    this.#observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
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
    this.values = [...(this.#defaults ?? [])];
    this.#close();
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  #readOptions(): void {
    this._options = [...this.querySelectorAll('option')].map((o) => ({
      value: o.value,
      label: (o.textContent ?? '').replace(/\s+/g, ' ').trim(),
      disabled: optionDisabled(o),
      group: optionGroup(o),
      selected: o.defaultSelected,
    }));
    // The first time options are read, `selected` ones become the initial (and reset) values.
    if (this.#defaults === null && this._options.length) {
      this.#defaults = this._options.filter((o) => o.selected).map((o) => o.value);
      if (!this.values.length) this.values = [...this.#defaults];
    }
  }

  #labelFor(value: string): string {
    return this._options.find((o) => o.value === value)?.label ?? value;
  }

  get #filtered(): Option[] {
    if (!this._text) return this._options;
    const q = fold(this._text);
    return this._options.filter((o) => fold(o.label).includes(q));
  }

  get #off(): boolean {
    return this.disabled || this.formDisabled;
  }

  get #input(): HTMLInputElement | null {
    return this.renderRoot?.querySelector('input') ?? null;
  }

  #openList(active: 'first' | 'last' | 'keep' = 'keep'): void {
    if (this.#off) return;
    this._open = true;
    const list = this.#filtered;
    if (active === 'first') this._active = list.findIndex((o) => !o.disabled);
    else if (active === 'last') this._active = list.map((o) => o.disabled).lastIndexOf(false);
  }

  #close(): void {
    this._open = false;
    this._active = -1;
    this._text = '';
  }

  #setValues(values: string[], announce: string): void {
    this.values = values;
    this._status = announce;
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #toggle(value: string): void {
    const label = this.#labelFor(value);
    if (this.values.includes(value)) this.#setValues(this.values.filter((v) => v !== value), this.removedLabel.replace('{option}', label));
    else this.#setValues([...this.values, value], this.addedLabel.replace('{option}', label));
    // Clear the typed text so the next search starts fresh; keep the list open for more choices.
    if (this._text) {
      this._text = '';
      this._active = this._options.findIndex((o) => o.value === value);
    }
  }

  #remove(value: string): void {
    if (this.#off) return;
    this.#setValues(this.values.filter((v) => v !== value), this.removedLabel.replace('{option}', this.#labelFor(value)));
    this.#input?.focus();
  }

  #move(step: number): void {
    const list = this.#filtered;
    if (!list.some((o) => !o.disabled)) return;
    let i = this._active;
    for (let n = 0; n < list.length; n++) {
      i = (i + step + list.length) % list.length;
      if (!list[i].disabled) break;
    }
    this._active = i;
  }

  #onInput = (e: Event): void => {
    this._text = (e.target as HTMLInputElement).value;
    this._open = true;
    const list = this.#filtered;
    this._active = this._text ? list.findIndex((o) => !o.disabled) : -1;
    this._status = list.length ? this.resultsLabel.replace('{count}', String(list.length)) : this.emptyLabel;
  };

  #onKeyDown = (e: KeyboardEvent): void => {
    if (this.#off) return;
    const list = this.#filtered;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!this._open) this.#openList(e.altKey ? 'keep' : 'first');
        else if (!e.altKey) this.#move(1);
        if (this._open && this._active < 0 && !e.altKey) this._active = list.findIndex((o) => !o.disabled);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!this._open) this.#openList('last');
        else this.#move(-1);
        break;
      case 'Enter':
        if (this._open && this._active >= 0 && list[this._active] && !list[this._active].disabled) {
          e.preventDefault();
          this.#toggle(list[this._active].value);
        } else if (this._open) {
          e.preventDefault();
        }
        break;
      case 'Escape':
        if (this._open) {
          e.preventDefault();
          this.#close();
        } else if (this._text) {
          e.preventDefault();
          this._text = '';
        }
        break;
      case 'Backspace':
        // Backspace in an empty input removes the last chosen option.
        if (!this._text && this.values.length) {
          e.preventDefault();
          this.#remove(this.values[this.values.length - 1]);
        }
        break;
      default:
    }
  };

  #onFocusOut = (e: FocusEvent): void => {
    if (this.renderRoot.contains(e.relatedTarget as Node)) return;
    this.#close();
  };

  #onToggle = (): void => {
    if (this.#off) return;
    if (this._open) this.#close();
    else this.#openList();
    this.#input?.focus();
  };

  #onOptionDown = (e: PointerEvent): void => {
    e.preventDefault(); // keep focus in the input
  };

  #onOptionClick = (e: MouseEvent): void => {
    const el = (e.target as Element).closest<HTMLElement>('[part="option"]');
    if (!el || el.getAttribute('aria-disabled') === 'true') return;
    const opt = this.#filtered[Number(el.dataset.index)];
    if (opt) {
      this._active = Number(el.dataset.index);
      this.#toggle(opt.value);
    }
  };

  #onOptionMove = (e: PointerEvent): void => {
    const el = (e.target as Element).closest<HTMLElement>('[part="option"]');
    if (el && el.getAttribute('aria-disabled') !== 'true') this._active = Number(el.dataset.index);
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-multi-select> needs a label.', this);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    const input = this.#input;
    const list = this.renderRoot.querySelector<HTMLElement>('[part="listbox"]');
    if (list && changed.has('_open')) {
      if (this._open && !list.matches(':popover-open')) list.showPopover();
      if (!this._open && list.matches(':popover-open')) list.hidePopover();
      this.toggleAttribute('data-open', this._open);
    }
    if (changed.has('_active') && this._active >= 0) {
      list?.querySelector(`[data-index="${this._active}"]`)?.scrollIntoView({ block: 'nearest' });
    }
    if (!input) return;
    if (this.#off || !this.name || !this.values.length) this.#internals.setFormValue(null);
    else {
      const fd = new FormData();
      for (const v of this.values) fd.append(this.name, v);
      this.#internals.setFormValue(fd);
    }
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, input);
    else if (this.required && !this.values.length) this.#internals.setValidity({ valueMissing: true }, 'Choose at least one option.', input);
    else this.#internals.setValidity({});
  }

  #highlight(label: string) {
    const q = this._text ? fold(this._text) : '';
    if (!q) return label;
    const i = fold(label).indexOf(q);
    if (i < 0) return label;
    return html`${label.slice(0, i)}<mark>${label.slice(i, i + q.length)}</mark>${label.slice(i + q.length)}`;
  }

  protected override render() {
    const id = this.#id;
    const invalid = !!this.errorText;
    const chosen = this.values.map((v) => this.#labelFor(v));
    const describedBy = [chosen.length ? `${id}-selected` : '', this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : '']
      .filter(Boolean)
      .join(' ');
    const list = this.#filtered;
    const active = this._open && this._active >= 0 ? `${id}-opt-${this._active}` : '';
    return html`
      <label part="label" for=${id}
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</label
      >
      <div part="field" @focusout=${this.#onFocusOut}>
        ${this.values.length
          ? html`<ul part="tags" role="list">
              ${this.values.map(
                (v, i) => html`<li>
                  <baroni-tag
                    part="tag"
                    size="sm"
                    variant="brand"
                    removable
                    remove-label=${this.removeLabel}
                    ?disabled=${this.#off}
                    @baroni-remove=${() => this.#remove(v)}
                    >${chosen[i]}</baroni-tag
                  >
                </li>`,
              )}
            </ul>`
          : nothing}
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
          placeholder=${this.values.length ? nothing : this.placeholder || nothing}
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
          aria-multiselectable="true"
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
              aria-selected=${this.values.includes(o.value) ? 'true' : 'false'}
              aria-disabled=${o.disabled ? 'true' : nothing}
              ?data-active=${i === this._active}
            >
              <span class="text">${this.#highlight(o.label)}</span><baroni-icon name="check-circle" size="inherit"></baroni-icon>
            </div>`,
          )}
          ${list.length ? nothing : html`<div part="empty">${this.emptyLabel}</div>`}
        </div>
      </div>
      <span class="described" id="${id}-selected">${this.selectedLabel} ${chosen.join(', ')}</span>
      <div class="sr-only" role="status">${this._status}</div>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-multi-select', BaroniMultiSelect);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-multi-select': BaroniMultiSelect;
  }
}
