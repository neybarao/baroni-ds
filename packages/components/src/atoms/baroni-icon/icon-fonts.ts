/**
 * Loads the Baroni Icons web fonts (D29: the design system consumes the icon font from a pinned
 * CDN release). Fonts must be declared on the document: `@font-face` inside a shadow root is not
 * applied by browsers, so this adds one constructed stylesheet to `document.adoptedStyleSheets`.
 */

/** Pinned release v38 of github.com/neybarao/baroni-icons (immutable commit, MIT license). */
export const ICON_FONT_RELEASE = {
  version: 'v38',
  commit: 'e52b9de866c8fc658594382edb5cbbc3a8dc5609',
} as const;

export const DEFAULT_ICON_FONT_BASE_URL = `https://cdn.jsdelivr.net/gh/neybarao/baroni-icons@${ICON_FONT_RELEASE.commit}/cdn/${ICON_FONT_RELEASE.version}/`;

/** Font families used by `<baroni-icon>`. Line and duotone outlines use the variable Stroke font. */
export const ICON_FONT_FAMILIES = {
  stroke: 'Baroni Stroke',
  filled: 'Baroni Filled',
  duotoneBase: 'Baroni Duotone Base',
} as const;

let registeredBaseUrl: string | undefined;

/**
 * Declares the icon fonts once per page. `<baroni-icon>` calls this with the default CDN on first
 * use. To self-host, copy stroke.woff2, filled.woff2 and duotone-base.woff2 from the pinned release
 * and call `registerIconFonts('/your/path/')` before the first icon renders.
 *
 * @returns the base URL in use (the first registration wins).
 */
export function registerIconFonts(baseUrl: string = DEFAULT_ICON_FONT_BASE_URL): string {
  if (registeredBaseUrl !== undefined || typeof document === 'undefined') return registeredBaseUrl ?? baseUrl;
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    @font-face {
      font-family: '${ICON_FONT_FAMILIES.stroke}';
      src: url('${base}stroke.woff2') format('woff2');
      font-weight: 100 900;
      font-display: block;
    }
    @font-face {
      font-family: '${ICON_FONT_FAMILIES.filled}';
      src: url('${base}filled.woff2') format('woff2');
      font-display: block;
    }
    @font-face {
      font-family: '${ICON_FONT_FAMILIES.duotoneBase}';
      src: url('${base}duotone-base.woff2') format('woff2');
      font-display: block;
    }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  registeredBaseUrl = base;
  return base;
}
