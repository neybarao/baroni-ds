import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';
import '../../atoms/baroni-progress/progress.js';

let nextId = 0;

/** One entry of the file list. Rejected files are listed with their reason but never submitted. */
export interface BaroniFileEntry {
  file: File;
  /** Why the file is not submitted: wrong type, too large, or a failed upload (setUploadError). */
  error: '' | 'type' | 'size' | 'upload';
  /** Upload progress from setProgress: 0-100, null while the amount is unknown, undefined when not tracked. */
  progress?: number | null;
  /** Message of a failed upload (setUploadError). */
  message?: string;
}

/** Does `file` match an `accept` list such as ".pdf, image/*, text/plain"? Empty accept = anything. */
export function fileMatchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return rules.some((r) => {
    if (r.startsWith('.')) return name.endsWith(r);
    if (r.endsWith('/*')) return type.startsWith(r.slice(0, -1));
    return type === r;
  });
}

/**
 * `<baroni-file-upload>` lets people choose files with a button or by dropping them on a dashed zone,
 * and lists the chosen files with their size and a remove button.
 *
 * @summary File picker with a drop zone and a file list, label, help and error text. Form-associated.
 *
 * @attr label - Visible label. Required.
 * @attr name - Name used when the form is submitted. Every accepted file is submitted under it.
 * @attr accept - Accepted types, as in the native input: extensions (`.pdf`), MIME types (`image/png`) or groups (`image/*`).
 * @attr multiple - Allows more than one file. Without it, a new file replaces the current one.
 * @attr max-size - Largest accepted file, in bytes. Larger files are listed with an error and not submitted.
 * @attr required - At least one accepted file is needed to submit. Adds a marker to the label.
 * @attr required-label - Text announced for the required marker. Default "required" (translate it).
 * @attr disabled - Not changeable, not focusable, not submitted.
 * @attr help-text - Hint shown under the zone (for example the accepted types and size), linked with aria-describedby.
 * @attr error-text - Error message. When set, the field is invalid and the message is shown with an icon.
 * @attr drop-label - Text in the zone. Default "Drag files here or" (translate it).
 * @attr button-label - Text of the choose button. Default "Choose file", or "Choose files" with multiple (translate it).
 * @attr remove-label - Start of each remove button's name; the file name is added. Default "Remove" (translate it).
 * @attr type-error-label - Message for a file of the wrong type. Default "File type not accepted." (translate it).
 * @attr thumbnails - Shows a small preview of image files (types `image/*`) in place of the file icon. Default off.
 * @attr progress-label - Name of each progress bar; `{file}` is replaced by the file name. Default "Uploading {file}" (translate it).
 * @attr done-label - Shown after the size once setProgress reaches 100, and announced with the file name. Default "Uploaded" (translate it).
 * @attr size-error-label - Message for a file over max-size; `{size}` is replaced by the limit. Default "File is larger than {size}." (translate it).
 *
 * @csspart label - The label.
 * @csspart dropzone - The dashed drop zone.
 * @csspart trigger - The choose button (styled like a small secondary baroni-button).
 * @csspart list - The file list (`<ul>`).
 * @csspart item - One file of the list.
 * @csspart remove - The remove button of a file.
 * @csspart thumbnail - The image preview of a file, with thumbnails.
 * @csspart progress - The progress bar of a file being uploaded (a baroni-progress), after setProgress.
 * @csspart help - Help text.
 * @csspart error - Error text.
 *
 * @fires change - The list of files changed (files added or removed).
 * @fires baroni-reject - Files were refused by `accept` or `max-size`. `detail.files` lists the refused entries ({ file, error }).
 */
export class BaroniFileUpload extends BaroniElement {
  static formAssociated = true;

  static override properties = {
    label: {},
    name: { reflect: true },
    accept: {},
    multiple: { type: Boolean, reflect: true },
    maxSize: { type: Number, attribute: 'max-size' },
    required: { type: Boolean, reflect: true },
    requiredLabel: { attribute: 'required-label' },
    disabled: { type: Boolean, reflect: true },
    helpText: { attribute: 'help-text' },
    errorText: { attribute: 'error-text', reflect: true },
    dropLabel: { attribute: 'drop-label' },
    buttonLabel: { attribute: 'button-label' },
    removeLabel: { attribute: 'remove-label' },
    typeErrorLabel: { attribute: 'type-error-label' },
    thumbnails: { type: Boolean, reflect: true },
    progressLabel: { attribute: 'progress-label' },
    doneLabel: { attribute: 'done-label' },
    sizeErrorLabel: { attribute: 'size-error-label' },
    formDisabled: { state: true },
    dragging: { state: true },
    entries: { state: true },
  };

  declare label: string;
  declare name: string;
  declare accept: string;
  declare multiple: boolean;
  declare maxSize: number;
  declare required: boolean;
  declare requiredLabel: string;
  declare disabled: boolean;
  declare helpText: string;
  declare errorText: string;
  declare dropLabel: string;
  declare buttonLabel: string;
  declare removeLabel: string;
  declare thumbnails: boolean;
  declare progressLabel: string;
  /** Object URLs of image previews, revoked when their file leaves the list. */
  readonly #previews = new Map<File, string>();
  declare doneLabel: string;
  declare typeErrorLabel: string;
  declare sizeErrorLabel: string;
  declare formDisabled: boolean;
  declare dragging: boolean;
  declare entries: BaroniFileEntry[];

  readonly #internals: ElementInternals;
  readonly #id = `baroni-file-upload-${nextId++}`;
  #dragDepth = 0;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_zone-bg: var(--baroni-file-upload-dropzone-background-default);
        --_zone-border: var(--baroni-file-upload-dropzone-border-default);
        --_zone-text: var(--baroni-file-upload-dropzone-text-default);
        display: flex;
        flex-direction: column;
        gap: var(--baroni-input-field-gap);
        min-inline-size: 0;
      }
      :host([error-text]:not([error-text=''])) {
        --_zone-border: var(--baroni-file-upload-dropzone-border-invalid);
      }
      :host([data-dragging]) {
        --_zone-bg: var(--baroni-file-upload-dropzone-background-dragging);
        --_zone-border: var(--baroni-file-upload-dropzone-border-dragging);
      }
      :host([data-disabled]) {
        --_zone-bg: var(--baroni-file-upload-dropzone-background-disabled);
        --_zone-border: var(--baroni-file-upload-dropzone-border-disabled);
        --_zone-text: var(--baroni-file-upload-dropzone-text-disabled);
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
      :host([data-disabled]) [part='label'] {
        color: var(--baroni-input-color-text-disabled);
      }
      [part='dropzone'] {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--baroni-file-upload-dropzone-gap);
        padding: var(--baroni-file-upload-dropzone-padding);
        border: var(--baroni-file-upload-dropzone-border-width) dashed var(--_zone-border);
        border-radius: var(--baroni-file-upload-dropzone-radius);
        background: var(--_zone-bg);
        color: var(--_zone-text);
        font-size: var(--baroni-file-upload-dropzone-font-size);
        line-height: var(--baroni-file-upload-dropzone-line-height);
        text-align: center;
      }
      [part='dropzone'] > baroni-icon {
        font-size: var(--baroni-file-upload-dropzone-icon-size);
        color: var(--baroni-file-upload-dropzone-icon-default);
      }
      :host([data-disabled]) [part='dropzone'] > baroni-icon {
        color: var(--_zone-text);
      }
      .prompt {
        margin: 0;
      }
      /* The choose button: the small secondary button (button.* tokens). */
      [part='trigger'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        block-size: var(--baroni-button-height-sm);
        padding-block: 0;
        padding-inline: var(--baroni-button-padding-inline-sm);
        border: var(--baroni-button-border-width) solid var(--baroni-button-secondary-border-default);
        border-radius: var(--baroni-button-radius);
        background: var(--baroni-button-secondary-background-default);
        color: var(--baroni-button-secondary-text-default);
        font: inherit;
        font-size: var(--baroni-button-font-size-sm);
        line-height: var(--baroni-button-line-height-sm);
        font-weight: var(--baroni-button-font-weight);
        cursor: pointer;
      }
      [part='trigger']:hover {
        border-color: var(--baroni-button-secondary-border-hover);
        background: var(--baroni-button-secondary-background-hover);
        color: var(--baroni-button-secondary-text-hover);
      }
      [part='trigger']:active {
        border-color: var(--baroni-button-secondary-border-active);
        background: var(--baroni-button-secondary-background-active);
        color: var(--baroni-button-secondary-text-active);
      }
      [part='trigger']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part='trigger']:disabled {
        border-color: var(--baroni-button-disabled-border);
        background: var(--baroni-button-disabled-background);
        color: var(--baroni-button-disabled-text);
        cursor: not-allowed;
      }
      input[type='file'] {
        display: none;
      }
      [part='list'] {
        display: flex;
        flex-direction: column;
        gap: var(--baroni-file-upload-list-gap);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      [part='item'] {
        display: flex;
        align-items: center;
        gap: var(--baroni-file-upload-item-gap);
        padding-block: var(--baroni-file-upload-item-padding-block);
        padding-inline: var(--baroni-file-upload-item-padding-inline);
        border: var(--baroni-file-upload-item-border-width) solid var(--baroni-file-upload-item-border-default);
        border-radius: var(--baroni-file-upload-item-radius);
        background: var(--baroni-file-upload-item-background-default);
      }
      [part='item'].invalid {
        border-color: var(--baroni-file-upload-item-border-invalid);
      }
      [part='item'] > baroni-icon {
        flex: none;
        font-size: var(--baroni-file-upload-item-icon-size);
        color: var(--baroni-file-upload-item-icon-default);
      }
      [part='item'].done > baroni-icon {
        color: var(--baroni-file-upload-item-icon-done);
      }
      [part='thumbnail'] {
        flex: none;
        inline-size: var(--baroni-file-upload-item-thumbnail-size);
        block-size: var(--baroni-file-upload-item-thumbnail-size);
        border-radius: var(--baroni-file-upload-item-thumbnail-radius);
        object-fit: cover;
      }
      [part='progress'] {
        margin-block-start: var(--baroni-file-upload-item-progress-gap);
      }
      [part='item'].invalid > baroni-icon {
        color: var(--baroni-file-upload-item-icon-error);
      }
      .info {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-inline-size: 0;
      }
      .name {
        overflow: hidden;
        color: var(--baroni-file-upload-item-text-name);
        font-size: var(--baroni-file-upload-item-name-font-size);
        line-height: var(--baroni-file-upload-item-name-line-height);
        font-weight: var(--baroni-file-upload-item-name-font-weight);
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .meta {
        color: var(--baroni-file-upload-item-text-meta);
        font-size: var(--baroni-file-upload-item-meta-font-size);
        line-height: var(--baroni-file-upload-item-meta-line-height);
      }
      .invalid .meta {
        color: var(--baroni-file-upload-item-text-error);
      }
      [part='remove'] {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--baroni-file-upload-item-remove-size);
        block-size: var(--baroni-file-upload-item-remove-size);
        padding: 0;
        border: none;
        border-radius: var(--baroni-file-upload-item-radius);
        background: none;
        color: var(--baroni-file-upload-item-icon-default);
        font-size: var(--baroni-file-upload-item-icon-size);
        cursor: pointer;
      }
      [part='remove']:hover {
        background: var(--baroni-file-upload-item-background-remove-hover);
      }
      [part='remove']:active {
        background: var(--baroni-file-upload-item-background-remove-active);
      }
      [part='remove']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='remove']:disabled {
        color: var(--baroni-file-upload-dropzone-text-disabled);
        cursor: not-allowed;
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
    this.name = '';
    this.accept = '';
    this.multiple = false;
    this.maxSize = NaN;
    this.required = false;
    this.requiredLabel = 'required';
    this.disabled = false;
    this.helpText = '';
    this.errorText = '';
    this.dropLabel = 'Drag files here or';
    this.buttonLabel = '';
    this.removeLabel = 'Remove';
    this.thumbnails = false;
    this.progressLabel = 'Uploading {file}';
    this.doneLabel = 'Uploaded';
    this.typeErrorLabel = 'File type not accepted.';
    this.sizeErrorLabel = 'File is larger than {size}.';
    this.formDisabled = false;
    this.dragging = false;
    this.entries = [];
    this.#internals = this.attachInternals();
  }

  /** The accepted files, in the order they were added. Read only: add files through the picker or drop. */
  get files(): File[] {
    return this.entries.filter((e) => !e.error).map((e) => e.file);
  }

  /**
   * Shows the upload progress of one listed file: a number from 0 to 100, or null while the amount is unknown.
   * The component does not upload; call this from your own upload code. At 100 the bar is replaced by
   * the done label and a check icon, and the file name is announced as uploaded.
   */
  setProgress(file: File, value: number | null): void {
    const entry = this.entries.find((e) => e.file === file);
    if (!entry || entry.error) return;
    const next = value === null ? null : Math.min(100, Math.max(0, Number(value) || 0));
    const wasDone = entry.progress === 100;
    this.entries = this.entries.map((e) => (e === entry ? { ...e, progress: next } : e));
    if (next === 100 && !wasDone) this.#say(`${file.name}: ${this.doneLabel}`);
  }

  /**
   * Marks one listed file as failed to upload, with a message shown in place of its size and announced.
   * Like a refused file, it stays listed until removed and is not submitted with the form.
   */
  setUploadError(file: File, message: string): void {
    const entry = this.entries.find((e) => e.file === file);
    if (!entry) return;
    this.entries = this.entries.map((e) => (e === entry ? { ...e, error: 'upload', message, progress: undefined } : e));
    this.#say(`${file.name}: ${message}`);
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /** Preview URL for an image file (created once per file), or '' for other files. */
  #preview(file: File): string {
    if (!this.thumbnails || !file.type.startsWith('image/') || typeof URL.createObjectURL !== 'function') return '';
    let url = this.#previews.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      this.#previews.set(file, url);
    }
    return url;
  }

  #revokePreviews(keep: Set<File> = new Set()): void {
    for (const [file, url] of this.#previews) {
      if (keep.has(file)) continue;
      URL.revokeObjectURL(url);
      this.#previews.delete(file);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#revokePreviews();
  }

  #say(text: string): void {
    const status = this.renderRoot.querySelector('[role="status"]');
    if (status) status.textContent = text;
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
    this.entries = [];
  }
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /** Removes every file. */
  clear(): void {
    if (!this.entries.length) return;
    this.entries = [];
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  get #isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  #lang(): string | undefined {
    return (this.closest('[lang]') as HTMLElement | null)?.lang || undefined;
  }

  /** "820 bytes", "12.5 kB", "3.1 MB" in the page language. */
  #formatSize(bytes: number): string {
    const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];
    let i = 0;
    let n = bytes;
    while (n >= 1000 && i < units.length - 1) {
      n /= 1000;
      i++;
    }
    try {
      return new Intl.NumberFormat(this.#lang(), { style: 'unit', unit: units[i], unitDisplay: i ? 'short' : 'long', maximumFractionDigits: 1 }).format(n);
    } catch {
      return `${Math.round(n * 10) / 10} ${['B', 'kB', 'MB', 'GB'][i]}`;
    }
  }

  #errorMessage(entry: BaroniFileEntry): string {
    if (entry.error === 'type') return this.typeErrorLabel;
    if (entry.error === 'size') return this.sizeErrorLabel.replace('{size}', this.#formatSize(this.maxSize));
    if (entry.error === 'upload') return entry.message ?? '';
    return '';
  }

  #add(list: FileList | File[]): void {
    const incoming = [...list];
    if (!incoming.length || this.#isDisabled) return;
    const picked = this.multiple ? incoming : incoming.slice(0, 1);
    const added: BaroniFileEntry[] = picked.map((file) => ({
      file,
      error: !fileMatchesAccept(file, this.accept) ? 'type' : this.maxSize > 0 && file.size > this.maxSize ? 'size' : '',
    }));
    this.entries = this.multiple ? [...this.entries, ...added] : added;
    const rejected = added.filter((e) => e.error);
    if (rejected.length) {
      this.dispatchEvent(new CustomEvent('baroni-reject', { bubbles: true, composed: true, detail: { files: rejected } }));
    }
    this.#announce(added);
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #announce(added: BaroniFileEntry[]): void {
    const status = this.renderRoot.querySelector('[role="status"]');
    if (!status) return;
    status.textContent = added.map((e) => (e.error ? `${e.file.name}: ${this.#errorMessage(e)}` : e.file.name)).join('. ');
  }

  #removeAt(index: number): void {
    const next = this.entries.filter((_, i) => i !== index);
    this.entries = next;
    const status = this.renderRoot.querySelector('[role="status"]');
    if (status) status.textContent = '';
    this.dispatchEvent(new Event('change', { bubbles: true }));
    // Keep focus in the component: the file now at this position, the one before it, or the choose button.
    this.updateComplete.then(() => {
      const buttons = [...this.renderRoot.querySelectorAll<HTMLButtonElement>('[part="remove"]')];
      const target = buttons[Math.min(index, buttons.length - 1)];
      if (target) target.focus();
      else this.renderRoot.querySelector<HTMLElement>('[part="trigger"]')?.focus();
    });
  }

  #pick = (): void => {
    if (this.#isDisabled) return;
    this.renderRoot.querySelector<HTMLInputElement>('input[type="file"]')?.click();
  };

  #onInputChange = (e: Event): void => {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    if (input.files) this.#add(input.files);
    input.value = '';
  };

  #hasFiles(e: DragEvent): boolean {
    return !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  }

  #onDragEnter = (e: DragEvent): void => {
    if (this.#isDisabled || !this.#hasFiles(e)) return;
    e.preventDefault();
    this.#dragDepth++;
    this.dragging = true;
  };

  #onDragOver = (e: DragEvent): void => {
    if (this.#isDisabled || !this.#hasFiles(e)) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
  };

  #onDragLeave = (): void => {
    this.#dragDepth = Math.max(0, this.#dragDepth - 1);
    if (!this.#dragDepth) this.dragging = false;
  };

  #onDrop = (e: DragEvent): void => {
    this.#dragDepth = 0;
    this.dragging = false;
    if (this.#isDisabled || !e.dataTransfer) return;
    e.preventDefault();
    this.#add(e.dataTransfer.files);
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label') && !this.label && typeof console !== 'undefined') {
      console.warn('<baroni-file-upload> needs a label.', this);
    }
  }

  protected override updated(): void {
    if (this.#previews.size) this.#revokePreviews(new Set(this.thumbnails ? this.entries.map((e) => e.file) : []));
    this.toggleAttribute('data-dragging', this.dragging);
    this.toggleAttribute('data-disabled', this.#isDisabled);
    const files = this.files;
    if (this.#isDisabled || !files.length) this.#internals.setFormValue(null);
    else {
      const data = new FormData();
      for (const f of files) data.append(this.name || 'file', f);
      this.#internals.setFormValue(data);
    }
    const anchor = this.renderRoot.querySelector<HTMLElement>('[part="trigger"]') ?? undefined;
    if (this.errorText) this.#internals.setValidity({ customError: true }, this.errorText, anchor);
    else if (this.required && !this.#isDisabled && !files.length) {
      this.#internals.setValidity({ valueMissing: true }, 'Choose a file.', anchor);
    } else this.#internals.setValidity({});
  }

  protected override render() {
    const id = this.#id;
    const disabled = this.#isDisabled;
    const invalid = !!this.errorText;
    const describedBy = [this.helpText ? `${id}-help` : '', invalid ? `${id}-error` : ''].filter(Boolean);
    const buttonText = this.buttonLabel || (this.multiple ? 'Choose files' : 'Choose file');
    return html`
      <span part="label" id="${id}-label"
        >${this.label}${this.required
          ? html`<span class="marker" aria-hidden="true"> *</span><span class="sr-only"> (${this.requiredLabel})</span>`
          : nothing}</span
      >
      <div
        part="dropzone"
        @dragenter=${this.#onDragEnter}
        @dragover=${this.#onDragOver}
        @dragleave=${this.#onDragLeave}
        @drop=${this.#onDrop}
      >
        <baroni-icon name="cloud-upload" size="inherit"></baroni-icon>
        <p class="prompt" aria-hidden="true">${this.dropLabel}</p>
        <button
          part="trigger"
          type="button"
          id="${id}-trigger"
          aria-labelledby="${id}-trigger ${id}-label"
          aria-describedby=${describedBy.join(' ') || nothing}
          aria-invalid=${invalid ? 'true' : nothing}
          ?disabled=${disabled}
          @click=${this.#pick}
        >
          ${buttonText}
        </button>
        <input
          type="file"
          tabindex="-1"
          aria-hidden="true"
          accept=${this.accept || nothing}
          ?multiple=${this.multiple}
          ?disabled=${disabled}
          @change=${this.#onInputChange}
          @cancel=${(e: Event) => e.stopPropagation()}
        />
      </div>
      ${this.entries.length
        ? html`<ul part="list" aria-label=${this.label}>
            ${this.entries.map(
              (entry, i) => {
                const done = !entry.error && entry.progress === 100;
                const busy = !entry.error && entry.progress !== undefined && !done;
                const size = this.#formatSize(entry.file.size);
                const preview = entry.error ? '' : this.#preview(entry.file);
                const meta = entry.error
                  ? this.#errorMessage(entry)
                  : done
                    ? `${size} · ${this.doneLabel}`
                    : busy && entry.progress !== null
                      ? `${size} · ${Math.round(entry.progress as number)}%`
                      : size;
                return html`<li part="item" class=${entry.error ? 'invalid' : done ? 'done' : ''}>
                ${preview && !entry.error && !done
                  ? html`<img part="thumbnail" src=${preview} alt="" />`
                  : html`<baroni-icon name=${entry.error ? 'error' : done ? 'check-circle' : 'document'} size="inherit"></baroni-icon>`}
                <span class="info">
                  <span class="name" title=${entry.file.name}>${entry.file.name}</span>
                  <span class="meta">${meta}</span>
                  ${busy
                    ? html`<baroni-progress
                        part="progress"
                        size="sm"
                        hide-label
                        label=${this.progressLabel.replace('{file}', entry.file.name)}
                        value=${entry.progress ?? nothing}
                      ></baroni-progress>`
                    : nothing}
                </span>
                <button
                  part="remove"
                  type="button"
                  aria-label="${this.removeLabel} ${entry.file.name}"
                  title="${this.removeLabel} ${entry.file.name}"
                  ?disabled=${disabled}
                  @click=${() => this.#removeAt(i)}
                >
                  <baroni-icon name="close" size="inherit"></baroni-icon>
                </button>
              </li>`;
              },
            )}
          </ul>`
        : nothing}
      <span class="sr-only" role="status" aria-live="polite"></span>
      ${this.helpText ? html`<p part="help" id="${id}-help">${this.helpText}</p>` : nothing}
      ${invalid
        ? html`<p part="error" id="${id}-error"><baroni-icon name="error" size="inherit"></baroni-icon><span>${this.errorText}</span></p>`
        : nothing}
    `;
  }
}

defineElement('baroni-file-upload', BaroniFileUpload);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-file-upload': BaroniFileUpload;
  }
}
