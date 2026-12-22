import { css, html, nothing, type TemplateResult } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import '../../atoms/baroni-icon/icon.js';

/** A page number, or 'gap' for an ellipsis. */
export type PageItem = number | 'gap';

/**
 * Pages to show: the first and last `boundaries` pages, `siblings` pages on each side of the current one, and gaps.
 * A gap that would hide a single page shows that page instead.
 */
export function pageItems(page: number, total: number, siblings = 1, boundaries = 1): PageItem[] {
  if (total < 1) return [];
  const p = Math.min(Math.max(1, page), total);
  const keep = new Set<number>();
  for (let i = 1; i <= Math.min(boundaries, total); i++) keep.add(i);
  for (let i = Math.max(1, total - boundaries + 1); i <= total; i++) keep.add(i);
  for (let i = Math.max(1, p - siblings); i <= Math.min(total, p + siblings); i++) keep.add(i);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: PageItem[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && n - prev > 2) out.push('gap');
    out.push(n);
  });
  return out;
}

/**
 * `<baroni-pagination>` lets people move between the pages of a long list or table.
 *
 * @summary Previous and next buttons with page numbers; links (href-template) or buttons that fire baroni-change.
 *
 * @attr page - Current page, from 1. Default 1.
 * @attr total-pages - Number of pages. Default 1.
 * @attr siblings - Pages shown on each side of the current page. Default 1.
 * @attr boundaries - Pages always shown at the start and the end. Default 1.
 * @attr href-template - URL for each page with `{page}` in it, for example `?page={page}`. Makes the items links; without it they are buttons.
 * @attr compact - Shows "Page 3 of 10" between previous and next instead of the page numbers (narrow screens).
 * @attr label - Accessible name of the navigation. Default "Pagination".
 * @attr previous-label - Text of the previous button. Default "Previous".
 * @attr next-label - Text of the next button. Default "Next".
 * @attr page-label - Accessible name of a page item, with `{page}`. Default "Page {page}".
 * @attr summary-label - Compact text, with `{page}` and `{total}`. Default "Page {page} of {total}".
 *
 * @csspart base - The list.
 * @csspart item - Each page link or button.
 * @csspart current - The current page item.
 * @csspart previous - The previous link or button.
 * @csspart next - The next link or button.
 * @csspart ellipsis - Each gap.
 * @csspart summary - The compact "Page 3 of 10" text.
 *
 * @event baroni-change - With buttons, the person picked a page. `detail.page` is the new page; `page` is already updated. Cancel it to keep the old page.
 */
export class BaroniPagination extends BaroniElement {
  static override properties = {
    page: { type: Number, reflect: true },
    totalPages: { type: Number, attribute: 'total-pages' },
    siblings: { type: Number },
    boundaries: { type: Number },
    hrefTemplate: { attribute: 'href-template' },
    compact: { type: Boolean, reflect: true },
    label: {},
    previousLabel: { attribute: 'previous-label' },
    nextLabel: { attribute: 'next-label' },
    pageLabel: { attribute: 'page-label' },
    summaryLabel: { attribute: 'summary-label' },
  };

  declare page: number;
  declare totalPages: number;
  declare siblings: number;
  declare boundaries: number;
  declare hrefTemplate: string;
  declare compact: boolean;
  declare label: string;
  declare previousLabel: string;
  declare nextLabel: string;
  declare pageLabel: string;
  declare summaryLabel: string;

  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        display: block;
      }
      [part~='base'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--baroni-pagination-gap);
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: var(--baroni-pagination-font-size);
        line-height: var(--baroni-pagination-line-height);
      }
      li {
        display: flex;
      }
      .control {
        all: unset;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--baroni-pagination-icon-gap);
        min-inline-size: var(--baroni-pagination-height);
        block-size: var(--baroni-pagination-height);
        padding-inline: var(--baroni-pagination-padding-inline);
        border: var(--baroni-pagination-border-width) solid transparent;
        border-radius: var(--baroni-pagination-radius);
        color: var(--baroni-pagination-text-default);
        font-weight: var(--baroni-pagination-font-weight);
        font-variant-numeric: tabular-nums;
        text-decoration: none;
        cursor: pointer;
        transition: background-color var(--baroni-motion-duration-sm) var(--baroni-motion-easing-standard);
      }
      .control:hover {
        background: var(--baroni-pagination-background-hover);
      }
      .control:active {
        background: var(--baroni-pagination-background-active);
      }
      .control:focus-visible {
        outline: var(--baroni-focus-ring-width) solid var(--baroni-focus-ring-color);
        outline-offset: var(--baroni-focus-ring-offset);
      }
      [part~='current'] {
        border-color: var(--baroni-pagination-border-current);
        background: var(--baroni-pagination-background-current);
        color: var(--baroni-pagination-text-current);
      }
      [part~='current']:hover {
        background: var(--baroni-pagination-background-current);
      }
      .control[aria-disabled='true'] {
        color: var(--baroni-pagination-text-disabled);
        background: none;
        cursor: not-allowed;
      }
      [part~='ellipsis'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--baroni-pagination-height);
        color: var(--baroni-pagination-text-ellipsis);
      }
      [part~='summary'] {
        padding-inline: var(--baroni-pagination-padding-inline);
        color: var(--baroni-pagination-text-summary);
        font-variant-numeric: tabular-nums;
      }
      baroni-icon {
        --baroni-icon-color: currentColor;
        font-size: var(--baroni-pagination-icon-size);
      }
      @media (forced-colors: active) {
        [part~='current'] { border-color: Highlight; }
      }
    `,
  ];

  constructor() {
    super();
    this.page = 1;
    this.totalPages = 1;
    this.siblings = 1;
    this.boundaries = 1;
    this.hrefTemplate = '';
    this.compact = false;
    this.label = 'Pagination';
    this.previousLabel = 'Previous';
    this.nextLabel = 'Next';
    this.pageLabel = 'Page {page}';
    this.summaryLabel = 'Page {page} of {total}';
  }

  private get _total() {
    return Math.max(1, Math.floor(this.totalPages) || 1);
  }

  private get _current() {
    return Math.min(Math.max(1, Math.floor(this.page) || 1), this._total);
  }

  private _go(target: number, e: Event) {
    if (this.hrefTemplate) return; // links navigate on their own
    e.preventDefault();
    const next = Math.min(Math.max(1, target), this._total);
    if (next === this._current) return;
    const old = this.page;
    this.page = next;
    const ev = new CustomEvent('baroni-change', { bubbles: true, composed: true, cancelable: true, detail: { page: next } });
    if (!this.dispatchEvent(ev)) this.page = old;
  }

  private _control(target: number, part: string, content: TemplateResult | string, opts: { label?: string; disabled?: boolean; current?: boolean } = {}) {
    const { label, disabled = false, current = false } = opts;
    if (this.hrefTemplate) {
      const href = disabled ? nothing : this.hrefTemplate.replaceAll('{page}', String(target));
      return html`<a
        class="control"
        part=${part}
        href=${href}
        role=${disabled ? 'link' : nothing}
        aria-disabled=${disabled ? 'true' : nothing}
        aria-current=${current ? 'page' : nothing}
        aria-label=${label ?? nothing}
        >${content}</a
      >`;
    }
    return html`<button
      class="control"
      part=${part}
      type="button"
      aria-disabled=${disabled ? 'true' : nothing}
      aria-current=${current ? 'page' : nothing}
      aria-label=${label ?? nothing}
      @click=${(e: Event) => !disabled && this._go(target, e)}
    >
      ${content}
    </button>`;
  }

  override render() {
    const total = this._total;
    const page = this._current;
    const prev = this._control(page - 1, 'previous', html`<baroni-icon name="chevron-left" flip-rtl size="inherit" aria-hidden="true"></baroni-icon>${this.previousLabel}`, {
      disabled: page <= 1,
    });
    const next = this._control(page + 1, 'next', html`${this.nextLabel}<baroni-icon name="chevron-right" flip-rtl size="inherit" aria-hidden="true"></baroni-icon>`, {
      disabled: page >= total,
    });
    const middle = this.compact
      ? html`<li><span part="summary">${this.summaryLabel.replaceAll('{page}', String(page)).replaceAll('{total}', String(total))}</span></li>`
      : pageItems(page, total, Math.max(0, this.siblings), Math.max(0, this.boundaries)).map((it) =>
          it === 'gap'
            ? html`<li><span part="ellipsis" aria-hidden="true">…</span></li>`
            : html`<li>
                ${this._control(it, it === page ? 'item current' : 'item', String(it), {
                  label: this.pageLabel.replaceAll('{page}', String(it)),
                  current: it === page,
                })}
              </li>`,
        );
    return html`<nav aria-label=${this.label}>
      <ul part="base" role="list">
        <li>${prev}</li>
        ${middle}
        <li>${next}</li>
      </ul>
    </nav>`;
  }
}

defineElement('baroni-pagination', BaroniPagination);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-pagination': BaroniPagination;
  }
}
