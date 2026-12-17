import { describe, it, expect } from 'vitest';
import { converter, displayable, formatHex, parse } from 'culori';
import { generatePalette, STEPS } from '../scripts/lib/palette.js';
import { readJson } from './helpers.js';

const toOklch = converter('oklch');

describe('palette generator', () => {
  const seeds = ['#6855d7', '#e11d48', '#0ea5e9', '#16a34a', '#facc15', 'oklch(0.6 0.25 330)', '#777777'];

  it.each(seeds)('builds 11 steps from 50 to 950 for %s', (seed) => {
    expect(Object.keys(generatePalette(seed)).map(Number)).toEqual(STEPS);
  });

  it.each(seeds)('gets darker at every step for %s', (seed) => {
    const p = generatePalette(seed, { pinSeed: true });
    const ls = STEPS.map((s) => p[s].l);
    for (let i = 1; i < ls.length; i++) expect(ls[i]).toBeLessThan(ls[i - 1]);
  });

  it.each(seeds)('keeps every step inside the sRGB gamut for %s', (seed) => {
    const p = generatePalette(seed);
    for (const s of STEPS) {
      const { l, c, h } = p[s];
      expect(displayable({ mode: 'oklch', l, c, h })).toBe(true);
    }
  });

  it('places the exact seed on its closest step when pinned', () => {
    const p = generatePalette('#6855d7', { pinSeed: true });
    expect(Object.values(p).some((c) => c.hex === '#6855d7')).toBe(true);
  });

  it('keeps the seed hue across the scale', () => {
    const hue = toOklch(parse('#0ea5e9')).h;
    const p = generatePalette('#0ea5e9');
    for (const s of STEPS) expect(p[s].h).toBeCloseTo(hue, 1);
  });

  it('uses a fixed chroma for tinted neutrals', () => {
    const p = generatePalette('#6855d7', { chroma: 0.012 });
    for (const s of STEPS) expect(p[s].c).toBeCloseTo(0.012, 3);
  });

  it('matches the committed primitive palette (run `npm run palette` after changing baroni.config.json)', () => {
    const config = readJson('baroni.config.json');
    const committed = readJson('src/primitive/color.json').color;
    for (const [name, { seed, chroma, pin }] of Object.entries(config.palettes)) {
      const p = generatePalette(seed, { chroma, pinSeed: pin === true });
      for (const s of STEPS) expect(committed[name][s].$value.hex).toBe(p[s].hex);
    }
  });

  it('stores a hex value that matches the OKLCH components', () => {
    const committed = readJson('src/primitive/color.json').color;
    for (const [name, scale] of Object.entries(committed)) {
      if (name.startsWith('$') || !scale[50]) continue;
      for (const s of STEPS) {
        const [l, c, h] = scale[s].$value.components;
        expect(formatHex({ mode: 'oklch', l, c, h })).toBe(scale[s].$value.hex);
      }
    }
  });
});
