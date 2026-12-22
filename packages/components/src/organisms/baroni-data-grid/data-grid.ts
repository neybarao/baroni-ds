import { css, html, nothing, svg } from 'lit';
import { defineElement } from '../../shared/baroni-element.js';
import { BaroniTable, type TableColumn, type TableRow } from '../baroni-table/table.js';

export type GridSelection = 'none' | 'single' | 'multiple';

/** Elements inside a cell that take focus instead of the cell itself (Baroni controls delegate focus to their inner control). */
const WIDGET = 'button, a[href], input, select, textarea, [tabindex]:not([data-r]), baroni-button, baroni-switch, baroni-text-field, baroni-number-field, baroni-select, baroni-combobox';
/** Widgets that use the arrow keys themselves. */
const KEEPS_KEYS = 'input:not([type="checkbox"]):not([type="radio"]), textarea, select, [contenteditable], baroni-text-field, baroni-number-field, baroni-select, baroni-combobox';
/** Rows moved by Page Up and Page Down. */
const PAGE = 10;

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
 *
 * @event baroni-sort - The person sorted a column. `detail` = { key, direction }. Cancel it to keep the old order.
 * @event baroni-selection-change - The selected rows changed. `detail` = { selectedKeys }.
 */
export class BaroniDataGrid extends BaroniTable {
  static override properties = {
    ...BaroniTable.properties,
    selection: { reflect: true },
    rowKey: { attribute: 'row-key' },
    selectedKeys: { attribute: false },
    selectAllLabel: { attribute: 'select-all-label' },
    selectRowLabel: { attribute: 'select-row-label' },
    _active: { state: true },
  };

  declare selection: GridSelection;
  declare rowKey: string;
  declare selectedKeys: unknown[];
  declare selectAllLabel: string;
  declare selectRowLabel: string;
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
      @media (forced-colors: active) {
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
    if (cell) this.#target(cell).focus();
  }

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

  #headerCell(col: TableColumn, c: number) {
    const sorted = this.sortKey === col.key && col.sortable;
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    const icon = sorted ? (this.sortDirection === 'descending' ? 'arrow-down' : 'arrow-up') : 'unfold-more';
    return html`<th
      part="header"
      scope="col"
      class=${align}
      data-r="0"
      data-c=${c}
      style=${col.width ? `inline-size: ${col.width}` : nothing}
      aria-sort=${sorted ? this.sortDirection : nothing}
    >
      ${col.sortable
        ? html`<button part="sort-button" type="button" @click=${() => this._sort(col)}>
            <span>${col.label}</span
            ><span class="sort-icon ${sorted ? '' : 'idle'}" aria-hidden="true"><baroni-icon name=${icon} size="inherit"></baroni-icon></span>
          </button>`
        : col.label}
    </th>`;
  }

  #bodyCell(col: TableColumn, row: TableRow, r: number, c: number) {
    const value = col.render ? col.render(row) : (row[col.key] ?? '');
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    return col.rowHeader
      ? html`<th part="cell" scope="row" class=${align} data-r=${r} data-c=${c}>${value}</th>`
      : html`<td part="cell" role="gridcell" class=${align} data-r=${r} data-c=${c}>${value}</td>`;
  }

  override render() {
    const cols = this.columns ?? [];
    const rows = this.sortedRows;
    const off = this.#multi ? 1 : 0;
    const selectedCount = rows.filter((r) => this.#isSelected(r)).length;
    return html`<div part="scroller">
      <table
        part="table"
        role="grid"
        aria-labelledby=${this.caption ? 'caption' : nothing}
        aria-multiselectable=${this.#multi ? 'true' : nothing}
        @keydown=${this.#onKeyDown}
        @focusin=${this.#onFocusIn}
      >
        ${this.caption ? html`<caption part="caption" id="caption" class=${this.hideCaption ? 'sr-only' : ''}>${this.caption}</caption>` : nothing}
        <thead>
          <tr>
            ${this.#multi
              ? html`<th part="header" scope="col" class="select" data-r="0" data-c="0">
                  ${this.#checkbox(rows.length > 0 && selectedCount === rows.length, this.selectAllLabel, () => this.#toggleAll(), selectedCount > 0 && selectedCount < rows.length)}
                </th>`
              : nothing}
            ${cols.map((col, i) => this.#headerCell(col, i + off))}
          </tr>
        </thead>
        <tbody>
          ${rows.length
            ? rows.map(
                (row, i) => html`<tr
                  part="row"
                  aria-selected=${this.selection === 'none' ? nothing : String(this.#isSelected(row))}
                  @click=${(e: MouseEvent) => this.#onRowClick(e, row)}
                >
                  ${this.#multi
                    ? html`<td part="cell" role="gridcell" class="select" data-r=${i + 1} data-c="0">
                        ${this.#checkbox(this.#isSelected(row), this.#rowName(row), () => this.#onRowCheck(row, i))}
                      </td>`
                    : nothing}
                  ${cols.map((col, j) => this.#bodyCell(col, row, i + 1, j + off))}
                </tr>`,
              )
            : html`<tr class="empty-row">
                <td class="empty" colspan=${Math.max(1, cols.length + off)}><slot name="empty">${this.emptyLabel}</slot></td>
              </tr>`}
        </tbody>
      </table>
    </div>`;
  }

  override willUpdate() {
    // Keep the tab stop on an existing cell when rows, columns or the selection mode change.
    const rows = this.sortedRows.length ? this.#rowCount : 1;
    const { r, c } = this._active;
    if (r >= rows || c >= this.#colCount) this._active = { r: Math.min(r, rows - 1), c: Math.max(0, Math.min(c, this.#colCount - 1)) };
  }

  override updated() {
    super.updated();
    this.#syncTabStops();
  }
}

defineElement('baroni-data-grid', BaroniDataGrid);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-data-grid': BaroniDataGrid;
  }
}
