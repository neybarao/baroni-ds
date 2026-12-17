import { describe, it, expect } from 'vitest';
import { parse, wcagContrast } from 'culori';
import { manifest, readJson } from './helpers.js';

const tokens = Object.fromEntries(manifest().tokens.map((t) => [t.name, t]));
const { pairs } = readJson('contrast-pairs.json');

const valueIn = (name, theme) => {
  const t = tokens[name];
  if (!t) throw new Error(`Unknown token in contrast-pairs.json: ${name}`);
  return t.modes?.[theme]?.value ?? t.value;
};

describe.each(['light', 'dark'])('WCAG AA contrast, %s theme', (theme) => {
  it.each(pairs.map((p) => [`${p.foreground} on ${p.background} (${p.min}:1)`, p]))('%s', (_, p) => {
    const fg = parse(valueIn(p.foreground, theme));
    const bg = parse(valueIn(p.background, theme));
    expect(fg, p.foreground).toBeTruthy();
    expect(bg, p.background).toBeTruthy();
    const ratio = wcagContrast(fg, bg);
    expect(ratio, `${p.foreground} on ${p.background} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(p.min);
  });
});
