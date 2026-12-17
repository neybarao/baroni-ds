import { css, html, nothing, type PropertyValues } from 'lit';
import { BaroniElement, defineElement } from '../../shared/baroni-element.js';
import { registerIconFonts } from './icon-fonts.js';
import { ICON_NAMES, type IconName } from './icon-names.js';

// Name -> private-use character. The fonts map ICON_NAMES[i] to U+E000 + i (checked by
// scripts/icon-names.py). Rendering the character instead of relying on the ligature works in
// every engine: WebKit does not form ligatures across the hyphen in names like "arrow-right".
let codepoints: Map<string, string> | undefined;
const glyphChar = (name: string): string | undefined => {
  codepoints ??= new Map(ICON_NAMES.map((n, i) => [n, String.fromCodePoint(0xe000 + i)]));
  return codepoints.get(name);
};

export type IconVariant = 'line' | 'filled' | 'duotone';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'inherit';

/**
 * `<baroni-icon>` renders one Baroni Icons glyph from the icon font.
 *
 * @summary Icon from the Baroni Icons font (line, filled or duotone).
 *
 * @attr name - Exact icon name from the catalog (see `ICON_NAMES`). Unknown names render nothing.
 * @attr variant - `line` (default), `filled` or `duotone`.
 * @attr size - `xs` 16, `sm` 20, `md` 24 (default), `lg` 32, `xl` 40, or `inherit` (1em, follows the text).
 * @attr weight - Stroke weight 100 to 900 for `line` and `duotone` (400 = the standard 1.8px stroke). Ignored by `filled`.
 * @attr label - Accessible name. Set it only when the icon carries meaning on its own; without it the icon is decorative and hidden from assistive technology.
 * @attr flip-rtl - Mirror the icon in right-to-left pages. Use it for directional icons such as arrows and chevrons.
 *
 * @cssprop --baroni-icon-color - Icon color. Default: `currentColor`.
 * @cssprop --baroni-icon-duotone-color - Color of the duotone fill layer. Default: the icon color.
 * @cssprop --baroni-icon-duotone-opacity - Opacity of the duotone fill layer. Default: 0.26.
 *
 * @csspart glyph - The element that draws the icon (both layers for duotone).
 */
export class BaroniIcon extends BaroniElement {
  static override styles = [
    BaroniElement.baseStyles,
    css`
      :host {
        --_size: var(--baroni-icon-size-md);
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        inline-size: var(--_size);
        block-size: var(--_size);
        color: var(--baroni-icon-color, currentColor);
        line-height: 1;
        vertical-align: middle;
      }
      :host([size='xs']) { --_size: var(--baroni-icon-size-xs); }
      :host([size='sm']) { --_size: var(--baroni-icon-size-sm); }
      :host([size='lg']) { --_size: var(--baroni-icon-size-lg); }
      :host([size='xl']) { --_size: var(--baroni-icon-size-xl); }
      :host([size='inherit']) { --_size: 1em; }
      :host([flip-rtl]:dir(rtl)) [part='glyph'] { transform: scaleX(-1); }

      [part='glyph'] {
        display: inline-grid;
        font-size: var(--_size);
        font-style: normal;
        font-synthesis: none;
        letter-spacing: normal;
        text-transform: none;
        line-height: 1;
        white-space: nowrap;
        direction: ltr;
        user-select: none;
      }
      [part='glyph'] > span { grid-area: 1 / 1; }
      .stroke { font-family: 'Baroni Stroke'; }
      .filled { font-family: 'Baroni Filled'; font-weight: 400; }
      .duotone-base {
        font-family: 'Baroni Duotone Base';
        font-weight: 400;
        color: var(--baroni-icon-duotone-color, inherit);
        opacity: var(--baroni-icon-duotone-opacity);
      }
    `,
  ];

  static override properties = {
    name: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    weight: { type: Number, reflect: true },
    label: {},
    flipRtl: { type: Boolean, reflect: true, attribute: 'flip-rtl' },
  };

  /** Exact icon name from the catalog. */
  declare name: IconName | '';
  declare variant: IconVariant;
  declare size: IconSize;
  /** Stroke weight, 100 to 900. */
  declare weight: number;
  declare label: string;
  declare flipRtl: boolean;

  constructor() {
    super();
    this.name = '';
    this.variant = 'line';
    this.size = 'md';
    this.weight = 400;
    this.label = '';
    this.flipRtl = false;
  }

  override connectedCallback(): void {
    registerIconFonts();
    super.connectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('label')) {
      if (this.label) {
        this.setAttribute('role', 'img');
        this.setAttribute('aria-label', this.label);
        this.removeAttribute('aria-hidden');
      } else {
        this.removeAttribute('role');
        this.removeAttribute('aria-label');
        this.setAttribute('aria-hidden', 'true');
      }
    }
  }

  protected override render() {
    const char = this.name ? glyphChar(this.name) : undefined;
    if (!char) return nothing;
    const weight = Math.min(900, Math.max(100, Number(this.weight) || 400));
    const stroke = html`<span class="stroke" style="font-weight:${weight}">${char}</span>`;
    switch (this.variant) {
      case 'filled':
        return html`<span part="glyph" aria-hidden="true"><span class="filled">${char}</span></span>`;
      case 'duotone':
        return html`<span part="glyph" aria-hidden="true"><span class="duotone-base">${char}</span>${stroke}</span>`;
      default:
        return html`<span part="glyph" aria-hidden="true">${stroke}</span>`;
    }
  }
}

defineElement('baroni-icon', BaroniIcon);

declare global {
  interface HTMLElementTagNameMap {
    'baroni-icon': BaroniIcon;
  }
}
