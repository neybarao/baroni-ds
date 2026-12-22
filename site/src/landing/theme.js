// The theme a visitor builds on the landing page, as CSS. The palette comes from the same generator that
// builds the system's own tokens (packages/tokens/scripts/lib/palette.js).
import { wcagContrast } from 'culori';
import { generatePalette } from '../../../packages/tokens/scripts/lib/palette.js';

export const DEFAULT_SEED = '#6855d7';
const NEUTRAL_CHROMA = 0.012; // same as "neutral" in packages/tokens/baroni.config.json

const RADII = {
  sharp: { xs: 'none', sm: 'none', md: 'none', lg: 'none', xl: 'none', '2xl': 'none' },
  round: { xs: '4', sm: '8', md: '16', lg: '20', xl: '24', '2xl': '32' },
};

/** Pairs that depend on the brand scale: white on 600 and 700 (buttons), 600 on the page and on tints, 300 on dark surfaces. */
const readable = (brand, neutral) =>
  wcagContrast('#ffffff', brand[600].hex) >= 4.5 &&
  wcagContrast('#ffffff', brand[700].hex) >= 4.5 &&
  wcagContrast(brand[600].hex, neutral[100].hex) >= 4.5 &&
  wcagContrast(brand[600].hex, brand[100].hex) >= 4.5 &&
  wcagContrast(brand[300].hex, neutral[800].hex) >= 4.5 &&
  wcagContrast(brand[400].hex, neutral[800].hex) >= 3;

/** @returns {{ brand: object, neutral: object, exact: boolean }} exact: the seed itself is one of the steps */
export function paletteFor(seed) {
  const neutral = generatePalette(seed, { chroma: NEUTRAL_CHROMA });
  const pinned = generatePalette(seed, { pinSeed: true });
  if (readable(pinned, neutral)) return { brand: pinned, neutral, exact: true };
  return { brand: generatePalette(seed), neutral, exact: false };
}

const oklch = ({ l, c, h }) => `oklch(${l} ${c} ${h})`;
const scale = (name, steps) => Object.entries(steps).map(([step, color]) => `  --baroni-color-${name}-${step}: ${oklch(color)};`);

/** CSS that restyles the system: only what differs from the defaults. Empty when nothing changed. */
export function themeCss({ seed, radius }, palette = paletteFor(seed)) {
  const lines = [];
  if (seed !== DEFAULT_SEED) lines.push(...scale('brand', palette.brand), ...scale('neutral', palette.neutral));
  for (const [size, v] of Object.entries(RADII[radius] ?? {})) {
    lines.push(`  --baroni-radius-${size}: ${v === 'none' ? '0' : `var(--baroni-dimension-${v})`};`);
  }
  return lines.length ? `:root {\n${lines.join('\n')}\n}\n` : '';
}
