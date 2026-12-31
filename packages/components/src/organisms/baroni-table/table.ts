import { css, html, nothing, type TemplateResult } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

export type TableSize = 'sm' | 'md' | 'lg';
export type SortDirection = 'ascending' | 'descending';
export type TableRow = Record<string, unknown>;

export interface TableColumn {
  /** Property of each row shown in this column. */
  key: string;
  /** Header text. */
  label: string;
  /** Lets people sort by this column. */
  sortable?: boolean;
  /** `end` for numbers and amounts. Default `start`. */
  align?: 'start' | 'center' | 'end';
  /** Makes the cells of this column row headers (th scope=row), usually the first column. */
  rowHeader?: boolean;
  /** CSS width of the column, for example `30%` or `12ch`. */
  width?: string;
  /** baroni-data-grid with `resizable`: set false to keep this column's width fixed. */
  resizable?: boolean;
  /** baroni-data-grid with `resizable`: narrowest width in pixels when resizing. Default 48. */
  minWidth?: number;
  /** baroni-data-grid: people can edit this column's cells (Enter, F2, typing or double-click). */
  editable?: boolean;
  /** baroni-data-grid: `text` (default) or `number` input when editing. */
  editor?: 'text' | 'number';
  /** Custom cell content. Default: the value as text. */
  render?: (row: TableRow) => TemplateResult | string | number;
  /** Custom sort value. Default: the value itself. */
  sortValue?: (row: TableRow) => string | number;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Compares two cell values: numbers by value, everything else as text (natural order, case-insensitive). */
export function compareValues(a: unknown, b: unknown): number {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1; // empty values last
  if (b == null || b === '') return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return collator.compare(String(a), String(b));
}

/**
 * `<baroni-table>` shows data in rows and columns: a native table built from `columns` and `rows`, with sortable headers.
 *
 * @summary Native table from columns and rows, with a caption, sortable columns, sizes, stripes and an empty state.
 *
 * @attr caption - Title of the table. It names the table; keep it even when hidden.
 * @attr hide-caption - Keeps the caption for screen readers but does not show it.
 * @attr size - Row height: `sm`, `md` (default) or `lg`.
 * @attr striped - Tints every other row.
 * @attr bordered - Draws a frame with rounded corners around the table.
 * @attr sticky-header - Keeps the header visible while the page or the table scrolls.
 * @attr sort-key - Key of the sorted column.
 * @attr sort-direction - `ascending` (default) or `descending`.
 * @attr manual-sort - Does not reorder the rows; only fires baroni-sort, for sorting on the server.
 * @attr empty-label - Text shown when there are no rows. Default "No data".
 *
 * @slot empty - Content shown when there are no rows (replaces empty-label), for example a baroni-empty-state.
 *
 * @csspart scroller - The horizontal scroll container.
 * @csspart table - The table.
 * @csspart caption - The caption.
 * @csspart header - Each column header cell.
 * @csspart sort-button - The button in a sortable header.
 * @csspart row - Each body row.
 * @csspart cell - Each body cell.
 *
 * @event baroni-sort - The person sorted a column. `detail` = { key, direction }. The rows are already sorted unless manual-sort. Cancel it to keep the old order.
 */
export class BaroniTable extends BaroniElement {
  static override properties = {
    columns: { attribute: false },
    rows: { attribute: false },
    caption: {},
    hideCaption: { type: Boolean, attribute: 'hide-caption', reflect: true },
    size: { reflect: true },
    striped: { type: Boolean, reflect: true },
    bordered: { type: Boolean, reflect: true },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    sortKey: { attribute: 'sort-key', reflect: true },
    sortDirection: { attribute: 'sort-direction', reflect: true },
    manualSort: { type: Boolean, attribute: 'manual-sort' },
    emptyLabel: { attribute: 'empty-label' },
    _scrollable: { state: true },
  };

  declare columns: TableColumn[];
  declare rows: TableRow[];
  declare caption: string;
  declare hideCaption: boolean;
  declare size: TableSize;
  declare striped: boolean;
  declare bordered: boolean;
  declare stickyHeader: boolean;
  declare sortKey: string;
  declare sortDirection: SortDirection;
  declare manualSort: boolean;
  declare emptyLabel: string;
  declare _scrollable: boolean;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_pad-block: var(--baroni-table-cell-padding-block-md);
        display: block;
        color: var(--baroni-table-text-default);
        font-size: var(--baroni-table-font-size);
        line-height: var(--baroni-table-line-height);
      }
      :host([size='sm']) { --_pad-block: var(--baroni-table-cell-padding-block-sm); }
      :host([size='lg']) { --_pad-block: var(--baroni-table-cell-padding-block-lg); }
      [part='scroller'] {
        overflow-x: auto;
        background: var(--baroni-table-background-default);
      }
      :host([sticky-header]) [part='scroller'] {
        overflow: visible;
      }
      :host([bordered]) [part='scroller'] {
        border: var(--baroni-table-border-width) solid var(--baroni-table-border-default);
        border-radius: var(--baroni-table-radius);
      }
      :host([bordered][sticky-header]) [part='scroller'] {
        overflow: clip;
      }
      [part='scroller']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      table {
        inline-size: 100%;
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
      }
      caption {
        padding-block-end: var(--baroni-table-caption-gap);
        color: var(--baroni-table-text-caption);
        font-size: var(--baroni-table-caption-font-size);
        line-height: var(--baroni-table-caption-line-height);
        font-weight: var(--baroni-table-caption-font-weight);
        text-align: start;
      }
      :host([bordered]) caption:not(.sr-only) {
        padding: var(--baroni-table-caption-gap) var(--baroni-table-cell-padding-inline) 0;
      }
      th,
      td {
        padding-block: var(--_pad-block);
        padding-inline: var(--baroni-table-cell-padding-inline);
        border-block-end: var(--baroni-table-border-width) solid var(--baroni-table-border-default);
        text-align: start;
        vertical-align: middle;
      }
      :host([bordered]) tbody tr:last-child > * {
        border-block-end: none;
      }
      thead th {
        background: var(--baroni-table-background-header);
        color: var(--baroni-table-text-header);
        font-weight: var(--baroni-table-header-font-weight);
        white-space: nowrap;
      }
      :host([sticky-header]) thead th {
        position: sticky;
        inset-block-start: 0;
        z-index: 1;
      }
      thead th[aria-sort] {
        color: var(--baroni-table-text-sorted);
      }
      tbody th {
        font-weight: inherit;
      }
      /* A badge as tall as the line, centered on the text, would push the line open by a pixel. This keeps the row on the grid. */
      td > :is(baroni-badge, baroni-tag),
      tbody th > :is(baroni-badge, baroni-tag) {
        margin-block: calc(-1 * var(--baroni-space-3xs));
      }
      .align-center { text-align: center; }
      .align-end { text-align: end; }
      :host([striped]) tbody tr:nth-child(even) {
        background: var(--baroni-table-background-striped);
      }
      tbody tr:hover {
        background: var(--baroni-table-background-hover);
      }
      [part='sort-button'] {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        /* Not on the text baseline: that adds a pixel or two to the row, depending on the font settings of the computer. */
        vertical-align: top;
        align-items: center;
        gap: var(--baroni-table-sort-gap);
        cursor: pointer;
        border-radius: var(--baroni-radius-sm);
      }
      .align-end [part='sort-button'] {
        flex-direction: row-reverse;
      }
      [part='sort-button']:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      .sort-icon {
        display: inline-flex;
        font-size: var(--baroni-table-sort-icon-size);
      }
      .sort-icon.idle {
        opacity: 0;
        transition: opacity var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      [part='sort-button']:hover .sort-icon.idle,
      [part='sort-button']:focus-visible .sort-icon.idle {
        opacity: 1;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
      }
      .empty {
        padding-block: var(--baroni-table-caption-gap);
        color: var(--baroni-table-text-empty);
        text-align: center;
      }
      tbody tr.empty-row:hover {
        background: none;
      }
      @media (forced-colors: active) {
        thead th { border-block-end-color: CanvasText; }
      }
    `,
  ];

  private _ro?: ResizeObserver;

  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.caption = '';
    this.hideCaption = false;
    this.size = 'md';
    this.striped = false;
    this.bordered = false;
    this.stickyHeader = false;
    this.sortKey = '';
    this.sortDirection = 'ascending';
    this.manualSort = false;
    this.emptyLabel = 'No data';
    this._scrollable = false;
  }

  override connectedCallback() {
    super.connectedCallback();
    // A scroll container that scrolls must be reachable by keyboard; one that does not should not be a tab stop.
    this._ro = new ResizeObserver(() => this._measure());
    this.updateComplete.then(() => {
      const s = this._scroller;
      if (s && this._ro) {
        this._ro.observe(s);
        const t = s.querySelector('table');
        if (t) this._ro.observe(t);
      }
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._ro?.disconnect();
  }

  private get _scroller() {
    return this.renderRoot.querySelector<HTMLElement>('[part="scroller"]');
  }

  private _measure() {
    const s = this._scroller;
    if (s) this._scrollable = s.scrollWidth > s.clientWidth + 1;
  }

  /** The rows in display order (sorted unless manual-sort). */
  get sortedRows(): TableRow[] {
    const rows = [...(this.rows ?? [])];
    const col = this.columns?.find((c) => c.key === this.sortKey && c.sortable);
    if (!col || this.manualSort) return rows;
    const val = col.sortValue ?? ((r: TableRow) => r[col.key]);
    const dir = this.sortDirection === 'descending' ? -1 : 1;
    // Stable sort; empty values stay last in both directions.
    return rows
      .map((r, i) => ({ r, i }))
      .sort((x, y) => {
        const a = val(x.r);
        const b = val(y.r);
        const emptyA = a == null || a === '';
        const emptyB = b == null || b === '';
        if (emptyA || emptyB) return emptyA === emptyB ? x.i - y.i : emptyA ? 1 : -1;
        return compareValues(a, b) * dir || x.i - y.i;
      })
      .map((x) => x.r);
  }

  protected _sort(col: TableColumn) {
    const oldKey = this.sortKey;
    const oldDir = this.sortDirection;
    const direction: SortDirection = this.sortKey === col.key && this.sortDirection === 'ascending' ? 'descending' : 'ascending';
    this.sortKey = col.key;
    this.sortDirection = direction;
    const ev = new CustomEvent('baroni-sort', { bubbles: true, composed: true, cancelable: true, detail: { key: col.key, direction } });
    if (!this.dispatchEvent(ev)) {
      this.sortKey = oldKey;
      this.sortDirection = oldDir;
    }
  }

  private _header(col: TableColumn) {
    const sorted = this.sortKey === col.key && col.sortable;
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    const icon = sorted ? (this.sortDirection === 'descending' ? 'arrow-down' : 'arrow-up') : 'unfold-more';
    return html`<th
      part="header"
      scope="col"
      class=${align}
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

  private _cell(col: TableColumn, row: TableRow) {
    const value = col.render ? col.render(row) : (row[col.key] ?? '');
    const align = col.align && col.align !== 'start' ? `align-${col.align}` : '';
    return col.rowHeader
      ? html`<th part="cell" scope="row" class=${align}>${value}</th>`
      : html`<td part="cell" class=${align}>${value}</td>`;
  }

  override render() {
    const cols = this.columns ?? [];
    const rows = this.sortedRows;
    return html`<div
      part="scroller"
      tabindex=${this._scrollable ? '0' : nothing}
      role=${this._scrollable ? 'region' : nothing}
      aria-labelledby=${this._scrollable && this.caption ? 'caption' : nothing}
    >
      <table part="table">
        ${this.caption ? html`<caption part="caption" id="caption" class=${this.hideCaption ? 'sr-only' : ''}>${this.caption}</caption>` : nothing}
        <thead>
          <tr>
            ${cols.map((c) => this._header(c))}
          </tr>
        </thead>
        <tbody>
          ${rows.length
            ? rows.map((r) => html`<tr part="row">${cols.map((c) => this._cell(c, r))}</tr>`)
            : html`<tr class="empty-row">
                <td class="empty" colspan=${Math.max(1, cols.length)}><slot name="empty">${this.emptyLabel}</slot></td>
              </tr>`}
        </tbody>
      </table>
    </div>`;
  }

  override updated() {
    this._measure();
  }
}

defineElement('baroni-table', BaroniTable);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-table': BaroniTable;
  }
}
