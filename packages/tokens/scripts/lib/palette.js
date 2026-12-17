// OKLCH palette generator: builds a 50-950 scale from one seed color.
// Every step is clamped to the sRGB gamut so contrast checks are exact on every screen.
import { parse, converter, clampChroma, displayable, formatHex } from 'culori';

const toOklch = converter('oklch');

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

// Target lightness per step (OKLCH L, 0-1). Tuned so that:
// - 50-200 work as subtle backgrounds, 600+ pass AA (4.5:1) as text on white,
// - 50-300 pass AA as text on 900/950 in dark mode.
export const LIGHTNESS = [0.975, 0.945, 0.89, 0.81, 0.71, 0.62, 0.52, 0.45, 0.38, 0.3, 0.23];

// Chroma multiplier per step, relative to the seed chroma (peaks in the middle).
export const CHROMA_CURVE = [0.12, 0.22, 0.42, 0.65, 0.85, 1, 1, 0.92, 0.8, 0.65, 0.5];

const round = (n, d) => Number(n.toFixed(d));

/**
 * @param {string} seed any CSS color (hex, oklch(), rgb()...)
 * @param {{ chroma?: number, pinSeed?: boolean }} [options]
 *   chroma: fixed chroma for the whole scale (used for tinted neutrals)
 *   pinSeed: place the exact seed color on the closest step (default false)
 * @returns {Record<string, {l:number,c:number,h:number,hex:string}>}
 */
export function generatePalette(seed, options = {}) {
  const parsed = parse(seed);
  if (!parsed) throw new Error(`Invalid seed color: ${seed}`);
  const base = toOklch(parsed);
  const hue = base.h ?? 0;
  const baseChroma = options.chroma ?? base.c;
  const pinSeed = options.pinSeed ?? false;

  // Step whose target lightness is closest to the seed.
  let pinIndex = -1;
  if (pinSeed) {
    let best = Infinity;
    LIGHTNESS.forEach((l, i) => {
      const d = Math.abs(l - base.l);
      if (d < best) { best = d; pinIndex = i; }
    });
  }

  const scale = {};
  STEPS.forEach((step, i) => {
    let color;
    if (i === pinIndex) {
      color = clampChroma({ mode: 'oklch', l: base.l, c: base.c, h: hue }, 'oklch');
    } else {
      const c = options.chroma !== undefined ? baseChroma : baseChroma * CHROMA_CURVE[i];
      color = clampChroma({ mode: 'oklch', l: LIGHTNESS[i], c, h: hue }, 'oklch');
    }
    // Round for readable tokens, then nudge chroma down until the rounded color is still in sRGB.
    const l = round(color.l, 4);
    const h = round(hue, 2);
    let c = round(color.c ?? 0, 4);
    while (c > 0 && !displayable({ mode: 'oklch', l, c, h })) c = round(c - 0.0001, 4);
    scale[step] = { l, c, h, hex: formatHex({ mode: 'oklch', l, c, h }) };
  });
  return scale;
}

/** DTCG color token value for an OKLCH color. */
export function dtcgColor({ l, c, h, hex }, alpha = 1) {
  const value = { colorSpace: 'oklch', components: [l, c, h], hex };
  if (alpha !== 1) value.alpha = alpha;
  return value;
}
