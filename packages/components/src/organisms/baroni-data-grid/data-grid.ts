import { css, html, nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineElement } from '../../shared/baroni-element.js';
import { BaroniTable, type TableColumn, type TableRow } from '../baroni-table/table.js';

export type GridSelection = 'none' | 'single' | 'multiple';

/** Elements inside a cell that take focus instead of the cell itself (Baroni controls delegate focus to their inner control). */
const WIDGET = 'button, a[href], input, select, textarea, [tabindex]:not([data-r]), baroni-button, baroni-switch, baroni-text-field, baroni-number-field, baroni-select, baroni-combobox';
/** Widgets that use the arrow keys themselves. */
const KEEPS_KEYS = 'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable], baroni-text-field, baroni-number-field, baroni-select, baroni-combobox';
/** Rows moved by Page Up and Page Down. */
const PAGE = 10;
/** Pixels added or removed by Alt+Left/Right on a header cell. */
const RESIZE_STEP = 16;
/** Narrowest column when resizing, unless the column sets minWidth. */
const MIN_WIDTH = 48;
/** With `virtual`: rows rendered above and below the visible ones. */
const OVERSCAN = 8;
/** With `virtual`: row height in pixels assumed until the first row is measured. */
const GUESS_ROW_HEIGHT = 40;

/**
 * `<baroni-data-grid>` is an interactive table: one tab stop, arrow keys move between cells (WAI-ARIA grid pattern),
 * and rows can be selected. Built on `<baroni-table>`: same columns, rows, sorting, sizes and styles.
 *
 * @summary Interactive table with cell keyboard navigation, sortable columns and single or multiple row selection.
 *
 * @attr caption - Title of the grid. It names the grid; keep it even when hidden.
 * @attr hide-caption - Keeps the caption for screen readers but does not show it.
 * @attr size - Row height: `sm`, `md` (default) or `lg`.
 * @attr striped - Tints every other row.
 * @attr bordered - Draws a frame with rounded corners around the grid.
 * @attr sticky-header - Keeps the header visible while the page or the grid scrolls.
 * @attr sort-key - Key of the sorted column.
 * @attr sort-direction - `ascending` (default) or `descending`.
 * @attr manual-sort - Does not reorder the rows; only fires baroni-sort, for sorting on the server.
 * @attr empty-label - Text shown when there are no rows. Default "No data".
 * @attr selection - `none` (default), `single` or `multiple` (adds a checkbox column).
 * @attr row-key - Property that identifies each row in selectedKeys. Default `id`.
 * @attr select-all-label - Name of the header checkbox. Default "Select all rows".
 * @attr resizable - Columns can be resized: drag the edge of a header, or press Alt+Left/Right on a header cell. A column with `resizable: false` keeps its width.
 * @attr resize-label - Announced after a keyboard resize; `{column}` and `{width}` (pixels) are replaced. Default "{column}: {width} px" (translate it).
 * @attr virtual - Renders only the rows in view, for long lists (thousands of rows). The grid scrolls inside itself (70% of the viewport tall unless you size `::part(scroller)`), keeps its header visible, and every row must have the same height.
 * @attr edit-label - Name of the cell editor; `{column}` and `{row}` are replaced. Default "{column}, {row}" (translate it).
 * @attr select-row-label - Name of each row checkbox; `{row}` is replaced by the row header text. Default "Select {row}".
 *
 * @slot empty - Content shown when there are no rows (replaces empty-label), for example a baroni-empty-state.
 *
 * @csspart scroller - The horizontal scroll container.
 * @csspart table - The grid (a table with role grid).
 * @csspart caption - The caption.
 * @csspart header - Each column header cell.
 * @csspart sort-button - The button in a sortable header.
 * @csspart row - Each body row.
 * @csspart cell - Each body cell.
 * @csspart checkbox - The selection checkboxes.
 * @csspart editor - The input that edits a cell (columns with `editable`).
 * @csspart resize-handle - The drag handle on the inline-end edge of a resizable header.
 *
 * @event baroni-sort - The person sorted a column. `detail` = { key, direction }. Cancel it to keep the old order.
 * @event baroni-selection-change - The selected rows changed. `detail` = { selectedKeys }.
 * @event baroni-cell-edit - A cell edit was confirmed. `detail` = { row, key, value, oldValue }. The grid then writes `value` into the row; cancel the event (preventDefault) to keep the old value, for example when a server refuses it.
 * @event baroni-column-resize - A column was resized (end of a drag, or each keyboard step). `detail` = { key, width } (pixels).
 */
export class BaroniDataGrid extends BaroniTable {
  static override properties = {
    ...BaroniTable.properties,
    selection: { reflect: true },
    rowKey: { attribute: 'row-key' },
    selectedKeys: { attribute: false },
    selectAllLabel: { attribute: 'select-all-label' },
    selectRowLabel: { attribute: 'select-row-label' },
    resizable: { type: Boolean, reflect: true },
    resizeLabel: { attribute: 'resize-label' },
    editLabel: { attribute: 'edit-label' },
    virtual: { type: Boolean, reflect: true },
    _range: { state: true },
    _editing: { state: true },
    columnWidths: { attribute: false },
    _active: { state: true },
    _status: { state: true },
  };

  declare selection: GridSelection;
  declare rowKey: string;
  declare selectedKeys: unknown[];
  declare selectAllLabel: string;
  declare selectRowLabel: string;
  declare resizable: boolean;
  declare resizeLabel: string;
  declare editLabel: string;
  declare virtual: boolean;
  /** With `virtual`: first and last (exclusive) row indexes that are rendered. */
  declare _range: { start: number; end: number };
  #rowHeight = GUESS_ROW_HEIGHT;
  #frame = 0;
  #sorted: { key: unknown[]; rows: TableRow[] } | null = null;
  /** Cell being edited (row and column indexes, as data-r/data-c), with its draft text. */
  declare _editing: { r: number; c: number; draft: string } | null;
  /**
   * Column widths in pixels by column key, set by resizing (or by you, to restore saved widths).
   * Empty until the first resize; then every column has a width and the grid uses a fixed layout.
   */
  declare columnWidths: Record<string, number>;
  declare _status: string;
  /** Active cell: row 0 is the header row; column 0 is the checkbox column when selection is multiple. */
  declare _active: { r: number; c: number };

  static override styles = [
    ...BaroniTable.styles,
    css`
      [data-r] {
        outline: none;
      }
      th[data-r]:focus-visible,
      td[data-r]:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: calc(-1 * var(--baroni-focus-ring-width));
      }
      [part='sort-button']:focus-visible {
        outline-offset: 0;
      }
      tbody tr[aria-selected='true'] {
        color: var(--baroni-data-grid-text-selected);
        background: var(--baroni-data-grid-background-selected);
      }
      tbody tr[aria-selected='true']:hover {
        background: var(--baroni-data-grid-background-selected-hover);
      }
      /* Non-color cue for the selected state: a brand bar on the inline-start edge of the row. */
      tbody tr[aria-selected='true'] > :first-child {
        box-shadow: inset var(--baroni-data-grid-selected-indicator-width) 0 0 var(--baroni-data-grid-border-selected);
      }
      :host(:dir(rtl)) tbody tr[aria-selected='true'] > :first-child {
        box-shadow: inset calc(-1 * var(--baroni-data-grid-selected-indicator-width)) 0 0 var(--baroni-data-grid-border-selected);
      }
      :host([selection='single']) tbody tr:not(.empty-row) {
        cursor: pointer;
      }
      .select {
        inline-size: 0;
        padding-inline: var(--baroni-data-grid-checkbox-gap);
      }
      .check {
        position: relative;
        display: grid;
        inline-size: var(--baroni-choice-size-sm);
        block-size: var(--baroni-choice-size-sm);
      }
      [part='checkbox'] {
        appearance: none;
        display: block;
        inline-size: var(--baroni-choice-size-sm);
        block-size: var(--baroni-choice-size-sm);
        margin: 0;
        border: var(--baroni-choice-border-width) solid var(--baroni-choice-color-border);
        border-radius: var(--baroni-choice-radius);
        background: var(--baroni-choice-color-background);
        cursor: pointer;
      }
      [part='checkbox']:hover {
        background: var(--baroni-choice-color-background-hover);
      }
      [part='checkbox']:checked,
      [part='checkbox']:indeterminate {
        border-color: var(--baroni-choice-color-border-checked);
        background: var(--baroni-choice-color-background-checked);
      }
      [part='checkbox']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      .mark {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        color: var(--baroni-choice-color-mark);
        pointer-events: none;
        visibility: hidden;
      }
      [part='checkbox']:checked + .mark,
      [part='checkbox']:indeterminate + .mark {
        visibility: visible;
      }
/* Positioned, so the visually hidden status after the table scrolls with it instead of stretching the page. */
      :host([virtual]) [part='scroller'] {
        position: relative;
        max-block-size: 70vh;
        overflow: auto;
        overscroll-behavior: contain;
      }
      :host([virtual]) thead th {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
      }
      tr.spacer,
      tr.spacer td {
        padding: 0;
        border: 0;
      }
      td.editable {
        cursor: text;
      }
      [part='editor'] {
        box-sizing: border-box;
        inline-size: 100%;
        margin: 0;
        padding-block: 0;
        padding-inline: var(--baroni-input-padding-inline-sm);
        border: var(--baroni-input-border-width) solid var(--baroni-input-color-border-focus);
        border-radius: var(--baroni-input-radius);
        background: var(--baroni-input-color-background);
        color: var(--baroni-input-color-text);
        font: inherit;
        text-align: inherit;
        outline: none;
      }
      [part='editor']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      th.resizable {
        position: relative;
      }
      :host([sticky-header]) th.resizable {
        position: sticky;
      }
      [part='resize-handle'] {
        position: absolute;
        z-index: 1;
        inset-block: 0;
        inset-inline-end: 0;
        inline-size: var(--baroni-data-grid-resize-handle-width);
        cursor: col-resize;
        touch-action: none;
      }
      [part='resize-handle']::after {
        content: '';
        position: absolute;
        inset-block: 0;
        inset-inline-end: 0;
        inline-size: var(--baroni-data-grid-resize-indicator-width);
      }
      [part='resize-handle']:hover::after,
      [part='resize-handle'][data-dragging]::after {
        background: var(--baroni-data-grid-border-resize);
      }
      table.fixed {
        table-layout: fixed;
      }
      table.fixed .select {
        inline-size: calc(var(--baroni-choice-size-sm) + 2 * var(--baroni-data-grid-checkbox-gap));
      }
      table.fixed th,
      table.fixed td {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      @media (forced-colors: active) {
        [part='resize-handle']:hover::after,
        [part='resize-handle'][data-dragging]::after {
          background: Highlight;
        }
        tbody tr[aria-selected='true'] > :first-child {
          border-inline-start: var(--baroni-data-grid-selected-indicator-width) solid Highlight;
        }
      }
    `,
  ];

  constructor() {
    super();
    this.selection = 'none';
    this.rowKey = 'id';
    this.selectedKeys = [];
    this.selectAllLabel = 'Select all rows';
    this.selectRowLabel = 'Select {row}';
    this.resizable = false;
    this.resizeLabel = '{column}: {width} px';
    this.editLabel = '{column}, {row}';
    this.virtual = false;
    this._range = { start: 0, end: 40 };
    this._editing = null;
    this.columnWidths = {};
    this._status = '';
    this._active = { r: 0, c: 0 };
  }

  get #multi() {
    return this.selection === 'multiple';
  }

  #key(row: TableRow): unknown {
    return row[this.rowKey] ?? row;
  }

  #isSelected(row: TableRow) {
    return this.selectedKeys.includes(this.#key(row));
  }

  /** The selected rows, in display order. */
  get selectedRows(): TableRow[] {
    return this.sortedRows.filter((r) => this.#isSelected(r));
  }

  #setSelection(keys: unknown[]) {
    this.selectedKeys = keys;
    this.dispatchEvent(new CustomEvent('baroni-selection-change', { bubbles: true, composed: true, detail: { selectedKeys: [...keys] } }));
  }

  /** Row (display index) where the last plain selection happened; Shift extends from here. */
  #anchor = -1;
  /** Shift was held on the last pointer press on a checkbox. */
  #shift = false;

  /** Adds every row from the anchor to `index` (display order) to the selection. */
  #selectRange(index: number) {
    const rows = this.sortedRows;
    const from = this.#anchor >= 0 && this.#anchor < rows.length ? this.#anchor : index;
    const [lo, hi] = from <= index ? [from, index] : [index, from];
    const keys = [...this.selectedKeys];
    for (let i = lo; i <= hi; i++) {
      const k = this.#key(rows[i]);
      if (!keys.includes(k)) keys.push(k);
    }
    this.#setSelection(keys);
  }

  #toggle(row: TableRow) {
    const k = this.#key(row);
    this.#anchor = this.sortedRows.indexOf(row);
    if (this.selection === 'single') this.#setSelection(this.#isSelected(row) ? [] : [k]);
    else if (this.#multi) this.#setSelection(this.#isSelected(row) ? this.selectedKeys.filter((x) => x !== k) : [...this.selectedKeys, k]);
  }

  #toggleAll() {
    const all = this.sortedRows.map((r) => this.#key(r));
    const every = all.length > 0 && all.every((k) => this.selectedKeys.includes(k));
    this.#setSelection(every ? [] : all);
  }

  #rowName(row: TableRow) {
    const col = this.columns.find((c) => c.rowHeader) ?? this.columns[0];
    const name = col ? String(row[col.key] ?? '') : String(this.#key(row));
    return this.selectRowLabel.replace('{row}', name);
  }

  /** Sorting runs once per change of rows, columns or sort, not on every read (long lists). */
  override get sortedRows(): TableRow[] {
    const key = [this.rows, this.columns, this.sortKey, this.sortDirection, this.manualSort];
    const c = this.#sorted;
    if (c && c.key.every((v, i) => v === key[i])) return c.rows;
    const rows = super.sortedRows;
    this.#sorted = { key, rows };
    return rows;
  }

  get #colCount() {
    return (this.columns?.length ?? 0) + (this.#multi ? 1 : 0);
  }

  get #rowCount() {
    return (this.rows?.length ?? 0) + 1;
  }

  #cells() {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[data-r]')];
  }

  #cell(r: number, c: number) {
    return this.renderRoot.querySelector<HTMLElement>(`[data-r="${r}"][data-c="${c}"]`);
  }

  /** The element that holds the tab stop for a cell: its first widget, or the cell itself. */
  #target(cell: HTMLElement) {
    return cell.querySelector<HTMLElement>(WIDGET) ?? cell;
  }

  #focusCell(r: number, c: number) {
    const rows = this.sortedRows.length ? this.#rowCount : 1;
    this._active = { r: Math.max(0, Math.min(rows - 1, r)), c: Math.max(0, Math.min(this.#colCount - 1, c)) };
    this.#syncTabStops();
    const cell = this.#cell(this._active.r, this._active.c);
    if (cell) {
      this.#target(cell).focus();
      if (this.virtual && this._active.r > 0) this.#reveal(cell);
      return;
    }
    // With `virtual` the row may not be rendered: scroll to it, then focus it.
    if (this.virtual && this._active.r > 0) {
      const { r: ar, c: ac } = this._active;
      this.#scrollToRow(ar - 1);
      this.updateComplete.then(() => {
        const next = this.#cell(ar, ac);
        if (!next) return;
        this.#syncTabStops();
        this.#target(next).focus();
        this.#reveal(next);
      });
    }
  }

  get #scrollerEl() {
    return this.renderRoot.querySelector<HTMLElement>('[part="scroller"]');
  }

  /** Header height inside the scroller (the sticky header covers the top rows). */
  get #headHeight() {
    return this.renderRoot.querySelector<HTMLElement>('thead')?.getBoundingClientRect().height ?? 0;
  }

  /** Scrolls so that a focused cell is not hidden under the sticky header or below the bottom edge. */
  #reveal(cell: HTMLElement) {
    const s = this.#scrollerEl;
    if (!s) return;
    const box = s.getBoundingClientRect();
    const c = cell.getBoundingClientRect();
    const top = box.top + this.#headHeight;
    if (c.top < top) s.scrollTop -= top - c.top;
    else if (c.bottom > box.bottom) s.scrollTop += c.bottom - box.bottom;
  }

  /** Scrolls a row index into view and renders the rows around it. */
  #scrollToRow(index: number) {
    const s = this.#scrollerEl;
    if (!s) return;
    const view = s.clientHeight - this.#headHeight;
    const rowTop = index * this.#rowHeight;
    const bodyTop = s.scrollTop;
    if (rowTop < bodyTop) s.scrollTop = rowTop;
    else if (rowTop + this.#rowHeight > bodyTop + view) s.scrollTop = rowTop + this.#rowHeight - view;
    this.#computeRange();
  }

  /** With `virtual`: works out which rows are in view from the scroll position. */
  #computeRange() {
    const s = this.#scrollerEl;
    const total = this.sortedRows.length;
    if (!s) return;
    const h = this.#rowHeight;
    const first = Math.floor(s.scrollTop / h);
    const count = Math.ceil(s.clientHeight / h) + 1;
    const start = Math.max(0, first - OVERSCAN);
    const end = Math.min(total, first + count + OVERSCAN);
    if (start !== this._range.start || end !== this._range.end) this._range = { start, end };
  }

  #onScroll = () => {
    if (!this.virtual || this.#frame) return;
    this.#frame = requestAnimationFrame(() => {
      this.#frame = 0;
      this.#computeRange();
    });
  };

  #syncTabStops() {
    for (const cell of this.#cells()) {
      cell.tabIndex = -1;
      for (const w of cell.querySelectorAll<HTMLElement>(WIDGET)) w.tabIndex = -1;
    }
    const { r, c } = this._active;
    const cell = this.#cell(r, c) ?? this.#cell(0, 0);
    if (cell) this.#target(cell).tabIndex = 0;
  }

  #onFocusIn = (e: FocusEvent) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-r]');
    if (!cell) return;
    const r = Number(cell.dataset.r);
    const c = Number(cell.dataset.c);
    if (r !== this._active.r || c !== this._active.c) {
      this._active = { r, c };
      this.#syncTabStops();
    }
  };

  #onKeyDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    const cell = t.closest<HTMLElement>('[data-r]');
    if (!cell || t.matches(KEEPS_KEYS)) return;
    let r = Number(cell.dataset.r);
    let c = Number(cell.dataset.c);
    const rtl = this.matches(':dir(rtl)');
    const ctrl = e.ctrlKey || e.metaKey;
    const last = this.sortedRows.length;
    // Editable cells: Enter or F2 edits the value, typing a character replaces it.
    const editCol = r > 0 && t === cell ? this.#colAt(c) : undefined;
    if (editCol?.editable) {
      const row = this.sortedRows[r - 1];
      if (e.key === 'Enter' || e.key === 'F2') {
        e.preventDefault();
        this.#startEdit(r, c, String(row[editCol.key] ?? ''), true);
        return;
      }
      if (e.key.length === 1 && e.key !== ' ' && !ctrl && !e.altKey) {
        e.preventDefault();
        this.#startEdit(r, c, e.key, false);
        return;
      }
    }
    if (e.altKey && r === 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const col = (this.columns ?? [])[c - (this.#multi ? 1 : 0)];
      if (!this.#canResize(col)) return;
      e.preventDefault();
      const grow = (e.key === 'ArrowRight') !== rtl;
      const current = this.#freezeWidths()[col.key];
      const w = this.#setWidth(col, current + (grow ? RESIZE_STEP : -RESIZE_STEP), true);
      this._status = this.resizeLabel.replace('{column}', col.label).replace('{width}', String(w));
      return;
    }
    switch (e.key) {
      case 'ArrowRight': c += rtl ? -1 : 1; break;
      case 'ArrowLeft': c += rtl ? 1 : -1; break;
      case 'ArrowDown':
      case 'ArrowUp': {
        const next = r + (e.key === 'ArrowDown' ? 1 : -1);
        // Shift+Arrow extends the selection to the next row (multiple selection).
        if (e.shiftKey && this.#multi && r > 0 && next > 0 && next <= last) {
          if (this.#anchor < 0) this.#anchor = r - 1;
          this.#selectRange(next - 1);
        }
        r = next;
        break;
      }
      case 'PageDown': r += PAGE; break;
      case 'PageUp': r -= PAGE; break;
      case 'Home': c = 0; if (ctrl) r = 0; break;
      case 'End': c = this.#colCount - 1; if (ctrl) r = last; break;
      case ' ': {
        // Space on a cell (not on a widget inside it) selects its row.
        if (t !== cell || r === 0 || this.selection === 'none') return;
        e.preventDefault();
        if (e.shiftKey && this.#multi) this.#selectRange(r - 1);
        else this.#toggle(this.sortedRows[r - 1]);
        return;
      }
      case 'a':
      case 'A':
        if (!ctrl || !this.#multi) return;
        e.preventDefault();
        this.#setSelection(this.sortedRows.map((x) => this.#key(x)));
        return;
      default:
        return;
    }
    e.preventDefault();
    this.#focusCell(r, c);
  };

  /** Row checkbox: a plain click toggles the row; Shift+click selects every row from the last one clicked. */
  #onRowCheck(row: TableRow, index: number) {
    if (this.#shift && this.#anchor >= 0 && !this.#isSelected(row)) {
      this.#shift = false;
      this.#selectRange(index);
      this.requestUpdate(); // the native checkbox already toggled; keep it in sync
      return;
    }
    this.#shift = false;
    this.#toggle(row);
  }

  #onRowClick(e: MouseEvent, row: TableRow) {
    if (this.selection !== 'single') return;
    if ((e.target as HTMLElement).closest(WIDGET)) return; // a widget in the cell handles its own click
    if (!this.#isSelected(row)) this.#toggle(row);
  }

  #checkbox(checked: boolean, label: string, onChange: () => void, indeterminate = false) {
    return html`<span class="check"
      ><input
        part="checkbox"
        type="checkbox"
        .checked=${checked}
        .indeterminate=${indeterminate}
        aria-label=${label}
        @click=${(e: MouseEvent) => (this.#shift = e.shiftKey)}
        @change=${onChange}
      /><svg
        class="mark"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        ${indeterminate ? svg`<path d="M5 10h10" />` : svg`<path d="M5 10.5l3.5 3.5 6.5-7.5" />`}
      </svg></span
    >`;
  }

  #colAt(c: number): TableColumn | undefined {
    return (this.columns ?? [])[c - (this.#multi ? 1 : 0)];
  }

  /** Starts editing cell (r, c) with `draft` as its text; `select` selects it all (Enter, F2, double-click). */
  #startEdit(r: number, c: number, draft: string, select: boolean) {
    this._editing = { r, c, draft };
    this.updateComplete.then(() => {
      const input = this.#cell(r, c)?.querySelector<HTMLInputElement>('[part="editor"]');
      if (!input) return;
      input.focus();
      if (select) input.select();
      else input.setSelectionRange(input.value.length, input.value.length);
    });
  }

  /** Ends editing. With `save`, confirms the draft (baroni-cell-edit, cancelable). `refocus` puts focus back on the cell. */
  #endEdit(save: boolean, refocus: boolean) {
    const edit = this._editing;
    if (!edit) return;
    this._editing = null;
    const col = this.#colAt(edit.c);
    const row = this.sortedRows[edit.r - 1];
    if (save && col && row) {
      const oldValue = row[col.key];
      const value = col.editor === 'number' ? (edit.draft.trim() === '' ? null : Number(edit.draft)) : edit.draft;
      const changed = !(value === oldValue || (typeof value === 'number' && Number.isNaN(value)));
      if (changed) {
        const ok = this.dispatchEvent(
          new CustomEvent('baroni-cell-edit', { bubbles: true, composed: true, cancelable: true, detail: { row, key: col.key, value, oldValue } }),
        );
        if (ok) {
          row[col.key] = value;
          this.#sorted = null;
          this.requestUpdate();
        }
      }
    }
    if (refocus) this.updateComplete.then(() => this.#focusCell(edit.r, edit.c));
  }

  #onEditorKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.#endEdit(true, true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // do not close a dialog around the grid
      this.#endEdit(false, true);
    } else if (e.key === 'Tab') {
      this.#endEdit(true, false);
    }
  };

  #canResize(col: TableColumn | undefined): col is TableColumn {
    return !!col && this.resizable && col.resizable !== false;
  }

  /** Measures every column once, so a resize changes only the column being resized. */
  #freezeWidths(): Record<string, number> {
    if (Object.keys(this.columnWidths).length) return { ...this.columnWidths };
    const off = this.#multi ? 1 : 0;
    const widths: Record<string, number> = {};
    (this.columns ?? []).forEach((col, i) => {
      const th = this.renderRoot.querySelector<HTMLElement>(`thead [data-c="${i + off}"]`);
      widths[col.key] = Math.round(th?.getBoundingClientRect().width ?? MIN_WIDTH);
    });
    return widths;
  }

  #setWidth(col: TableColumn, width: number, notify: boolean) {
    const widths = this.#freezeWidths();
    widths[col.key] = Math.max(col.minWidth ?? MIN_WIDTH, Math.round(width));
    this.columnWidths = widths;
    if (notify) {
      this.dispatchEvent(new CustomEvent('baroni-column-resize', { bubbles: true, composed: true, detail: { key: col.key, width: widths[col.key] } }));
    }
    return widths[col.key];
  }

  #onResizeDown(e: PointerEvent, col: TableColumn) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const handle = e.currentTarget as HTMLElement;
    const th = handle.closest('th') as HTMLElement;
    const start = e.clientX;
    const startWidth = th.getBoundingClientRect().width;
    const dir = this.matches(':dir(rtl)') ? -1 : 1;
    handle.setPointerCapture(e.pointerId);
    handle.dataset.dragging = '';
    const move = (ev: PointerEvent) => this.#setWidth(col, startWidth + (ev.clientX - start) * dir, false);
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      delete handle.dataset.dragging;
      this.#setWidth(col, this.columnWidths[col.key] ?? startWidth, true);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  #headerCell(col: TableColumn, c: number) {
    const sorted = this.sortKey === col.key && col.sortable;
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    const icon = sorted ? (this.sortDirection === 'descending' ? 'arrow-down' : 'arrow-up') : 'unfold-more';
    const resizable = this.#canResize(col);
    const px = this.columnWidths[col.key];
    const width = px !== undefined ? `${px}px` : col.width;
    return html`<th
      part="header"
      scope="col"
      class="${align}${resizable ? ' resizable' : ''}"
      data-r="0"
      data-c=${c}
      style=${width ? `inline-size: ${width}` : nothing}
      aria-sort=${sorted ? this.sortDirection : nothing}
    >
      ${col.sortable
        ? html`<button part="sort-button" type="button" @click=${() => this._sort(col)}>
            <span>${col.label}</span
            ><span class="sort-icon ${sorted ? '' : 'idle'}" aria-hidden="true"><baroni-icon name=${icon} size="inherit"></baroni-icon></span>
          </button>`
        : col.label}
      ${resizable
        ? html`<span part="resize-handle" aria-hidden="true" @pointerdown=${(e: PointerEvent) => this.#onResizeDown(e, col)} @click=${(e: Event) => e.stopPropagation()}></span>`
        : nothing}
    </th>`;
  }

  #bodyCell(col: TableColumn, row: TableRow, r: number, c: number) {
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    const edit = this._editing;
    if (edit && edit.r === r && edit.c === c) {
      const label = this.editLabel.replace('{column}', col.label).replace('{row}', this.#rowTitle(row));
      const editor = html`<input
        part="editor"
        type=${col.editor === 'number' ? 'number' : 'text'}
        .value=${edit.draft}
        aria-label=${label}
        @input=${(e: Event) => (this._editing = { ...edit, draft: (e.target as HTMLInputElement).value })}
        @keydown=${this.#onEditorKeyDown}
        @blur=${() => this.#endEdit(true, false)}
      />`;
      return col.rowHeader
        ? html`<th part="cell" scope="row" class=${align} data-r=${r} data-c=${c}>${editor}</th>`
        : html`<td part="cell" role="gridcell" class=${align} data-r=${r} data-c=${c}>${editor}</td>`;
    }
    const value = col.render ? col.render(row) : (row[col.key] ?? '');
    const editable = !!col.editable;
    const cls = `${align}${editable ? ' editable' : ''}`;
    const readonly = this.#anyEditable && !editable ? 'true' : nothing;
    return col.rowHeader
      ? html`<th part="cell" scope="row" class=${cls} data-r=${r} data-c=${c} @dblclick=${editable ? () => this.#startEdit(r, c, String(row[col.key] ?? ''), true) : nothing}>${value}</th>`
      : html`<td
          part="cell"
          role="gridcell"
          class=${cls}
          data-r=${r}
          data-c=${c}
          aria-readonly=${readonly}
          @dblclick=${editable ? () => this.#startEdit(r, c, String(row[col.key] ?? ''), true) : nothing}
        >${value}</td>`;
  }

  get #anyEditable() {
    return (this.columns ?? []).some((c) => c.editable);
  }

  /** Text of the row header cell (or the first column), used to name the editor. */
  #rowTitle(row: TableRow) {
    const col = this.columns.find((c) => c.rowHeader) ?? this.columns[0];
    return col ? String(row[col.key] ?? '') : '';
  }

  override render() {
    const cols = this.columns ?? [];
    const rows = this.sortedRows;
    const off = this.#multi ? 1 : 0;
    const selected = new Set(this.selectedKeys);
    const selectedCount = this.selectedKeys.length ? rows.filter((r) => selected.has(this.#key(r))).length : 0;
    const virtual = this.virtual && rows.length > 0;
    const start = virtual ? Math.min(this._range.start, rows.length) : 0;
    const end = virtual ? Math.min(this._range.end, rows.length) : rows.length;
    const shown = virtual ? rows.slice(start, end) : rows;
    const span = Math.max(1, cols.length + off);
    const spacer = (px: number) =>
      px > 0 ? html`<tr class="spacer" role="presentation" aria-hidden="true"><td colspan=${span} style="block-size: ${px}px"></td></tr>` : nothing;
    return html`<div part="scroller" @scroll=${this.#onScroll}>
      <table
        part="table"
        class=${Object.keys(this.columnWidths).length ? 'fixed' : ''}
        style=${this.#tableWidth()}
        role="grid"
        aria-labelledby=${this.caption ? 'caption' : nothing}
        aria-multiselectable=${this.#multi ? 'true' : nothing}
        aria-rowcount=${virtual ? rows.length + 1 : nothing}
        @keydown=${this.#onKeyDown}
        @focusin=${this.#onFocusIn}
      >
        ${this.caption ? html`<caption part="caption" id="caption" class=${this.hideCaption ? 'sr-only' : ''}>${this.caption}</caption>` : nothing}
        <thead>
          <tr aria-rowindex=${virtual ? 1 : nothing}>
            ${this.#multi
              ? html`<th part="header" scope="col" class="select" data-r="0" data-c="0">
                  ${this.#checkbox(rows.length > 0 && selectedCount === rows.length, this.selectAllLabel, () => this.#toggleAll(), selectedCount > 0 && selectedCount < rows.length)}
                </th>`
              : nothing}
            ${cols.map((col, i) => this.#headerCell(col, i + off))}
          </tr>
        </thead>
        <tbody>
          ${virtual ? spacer(start * this.#rowHeight) : nothing}
          ${rows.length
            ? repeat(shown, (row) => this.#key(row), (row, n) => {
                const i = n + start;
                return html`<tr
                  part="row"
                  aria-rowindex=${virtual ? i + 2 : nothing}
                  aria-selected=${this.selection === 'none' ? nothing : String(this.#isSelected(row))}
                  @click=${(e: MouseEvent) => this.#onRowClick(e, row)}
                >
                  ${this.#multi
                    ? html`<td part="cell" role="gridcell" class="select" data-r=${i + 1} data-c="0">
                        ${this.#checkbox(this.#isSelected(row), this.#rowName(row), () => this.#onRowCheck(row, i))}
                      </td>`
                    : nothing}
                  ${cols.map((col, j) => this.#bodyCell(col, row, i + 1, j + off))}
                </tr>`;
              })
            : html`<tr class="empty-row">
                <td class="empty" colspan=${span}><slot name="empty">${this.emptyLabel}</slot></td>
              </tr>`}
          ${virtual ? spacer((rows.length - end) * this.#rowHeight) : nothing}
        </tbody>
      </table>
      <div class="sr-only" role="status">${this._status}</div>
    </div>`;
  }

  /** With resized columns the table is as wide as its columns (it scrolls when wider than the grid). */
  #tableWidth() {
    const widths = this.columnWidths;
    const cols = this.columns ?? [];
    if (!Object.keys(widths).length) return nothing;
    const sum = cols.reduce((t, col) => t + (widths[col.key] ?? MIN_WIDTH), 0);
    const select = this.#multi ? this.renderRoot.querySelector<HTMLElement>('thead .select')?.getBoundingClientRect().width ?? 0 : 0;
    return `inline-size: ${Math.round(sum + select)}px; min-inline-size: 0`;
  }

  #needRange = false;

  override willUpdate(changed: Map<string, unknown>) {
    if (['virtual', 'rows', 'sortKey', 'sortDirection'].some((k) => changed.has(k))) this.#needRange = true;
    // Keep the tab stop on an existing cell when rows, columns or the selection mode change.
    const rows = this.sortedRows.length ? this.#rowCount : 1;
    const { r, c } = this._active;
    if (r >= rows || c >= this.#colCount) this._active = { r: Math.min(r, rows - 1), c: Math.max(0, Math.min(c, this.#colCount - 1)) };
  }

  override updated() {
    super.updated();
    this.#syncTabStops();
    if (!this.virtual) return;
    // Measure the real row height once rows are rendered, then fill the view.
    const row = this.renderRoot.querySelector<HTMLElement>('tbody tr[part="row"]');
    const h = row?.getBoundingClientRect().height;
    if (h && Math.abs(h - this.#rowHeight) > 0.5) {
      this.#rowHeight = h;
      this.requestUpdate();
    }
    if (this.#needRange) {
      this.#needRange = false;
      this.#computeRange();
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }
}

defineElement('baroni-data-grid', BaroniDataGrid);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-data-grid': BaroniDataGrid;
  }
}
