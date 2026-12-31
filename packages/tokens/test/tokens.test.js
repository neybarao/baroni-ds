import { describe, it, expect } from 'vitest';
import { css, flatten, manifest, readJson, sourceFiles, MODE_FILE } from './helpers.js';

const files = sourceFiles();
const m = manifest();
const byName = Object.fromEntries(m.tokens.map((t) => [t.name, t]));
const primitiveNames = new Set(m.tokens.filter((t) => t.tier === 'primitive').map((t) => t.name));

/** Every px value used by a token, for every mode (from the DTCG source). */
function pxValues(predicate) {
  const out = [];
  for (const f of files) {
    for (const t of flatten(readJson(f))) {
      const v = t.token.$value;
      if (t.type === 'dimension' && typeof v === 'object' && v.unit === 'px' && predicate(t.name)) out.push([`${f} ${t.name}`, v.value]);
    }
  }
  return out;
}

describe('source files', () => {
  it('use the DTCG $value/$type format', () => {
    for (const f of files) {
      for (const t of flatten(readJson(f))) {
        expect(t.type, `${f}: ${t.name} has no $type`).toBeTruthy();
        expect(t.token).not.toHaveProperty('value');
      }
    }
  });

  it('never define the same token twice outside mode files', () => {
    const seen = new Map();
    for (const f of files.filter((f) => !MODE_FILE.test(f))) {
      for (const t of flatten(readJson(f))) {
        expect(seen.get(t.name), `${t.name} defined in ${seen.get(t.name)} and ${f}`).toBeUndefined();
        seen.set(t.name, f);
      }
    }
  });

  it('define the same tokens in every mode of a family', () => {
    const names = (f) => flatten(readJson(f)).map((t) => t.name).sort();
    expect(names('src/semantic/color.dark.json')).toEqual(names('src/semantic/color.light.json'));
    expect(names('src/semantic/elevation.dark.json')).toEqual(names('src/semantic/elevation.light.json'));
    expect(names('src/semantic/density.compact.json')).toEqual(names('src/semantic/density.default.json'));
    expect(names('src/semantic/density.comfortable.json')).toEqual(names('src/semantic/density.default.json'));
  });
});

describe('8pt grid (D134)', () => {
  const onGrid = (px) => px === 2 || px === 4 || px % 8 === 0;

  it('keeps the raw size scale on the grid (4 and 2 are the only smaller steps)', () => {
    const values = pxValues((n) => n.startsWith('dimension.') && !['dimension.1', 'dimension.9999'].includes(n));
    expect(values.length).toBeGreaterThan(10);
    for (const [where, v] of values) expect(onGrid(v), `${where} = ${v}px`).toBe(true);
  });

  it('keeps every size of every tier on the grid, in every density (font sizes are free)', () => {
    const px = (value) => (value.endsWith('rem') ? parseFloat(value) * 16 : parseFloat(value));
    const values = m.tokens
      .filter((t) => t.type === 'dimension' && !/font-size|^font\.size\.|^(text|heading)\..*size$|letter-spacing/.test(t.name))
      .flatMap((t) => (t.modes ? Object.entries(t.modes).map(([mode, x]) => [`${t.name} (${mode})`, x.value]) : [[t.name, t.value]]))
      .map(([where, value]) => [where, px(String(value))]);
    expect(values.length).toBeGreaterThan(300);
    const off = values.filter(([, v]) => v !== 1 && v !== 9999 && !onGrid(v)).map(([where, v]) => `${where} = ${v}px`);
    expect(off).toEqual([]);
  });

  it('keeps every control at least 24px high in every density (WCAG 2.5.8 target size)', () => {
    const heights = m.tokens
      .filter((t) => /^(control|button|input)\.height\./.test(t.name))
      .flatMap((t) => (t.modes ? Object.entries(t.modes).map(([mode, x]) => [`${t.name} (${mode})`, x.value]) : [[t.name, t.value]]));
    expect(heights.length).toBeGreaterThan(0);
    for (const [where, v] of heights) expect(parseFloat(v) * 16, where).toBeGreaterThanOrEqual(24);
  });

  it('keeps every line-height a multiple of 8', () => {
    const values = pxValues((n) => n.startsWith('font.line-height.'));
    for (const [where, v] of values) expect(v % 8, `${where} = ${v}px`).toBe(0);
  });

  it('builds px to rem for code', () => {
    expect(byName['space.md'].value).toBe('1rem');
    expect(byName['text.sm.size'].value).toBe('0.875rem');
    expect(byName['control.height.md'].modes.default.value).toBe('2.5rem');
  });
});

describe('token tiers', () => {
  it('has primitive, semantic and component tiers', () => {
    const tiers = new Set(m.tokens.map((t) => t.tier));
    expect([...tiers].sort()).toEqual(['component', 'primitive', 'semantic']);
  });

  it('component tokens reference only semantic or component tokens, never primitives', () => {
    for (const t of m.tokens.filter((t) => t.tier === 'component')) {
      const ref = typeof t.source === 'string' && t.source.match(/^\{(.+)\}$/)?.[1];
      expect(ref, `${t.name} must be a reference`).toBeTruthy();
      expect(primitiveNames.has(ref), `${t.name} references primitive ${ref}`).toBe(false);
    }
  });

  it('semantic tokens use t-shirt sizes or named roles', () => {
    for (const n of Object.keys(byName).filter((n) => /^(space|radius|text|control)\./.test(n))) {
      expect(n, n).toMatch(/\.(none|full|gap|weight|regular|medium|semibold|bold|[0-9]?x{0,2}s|sm|md|lg|[0-9]?x{0,2}l)(\.|$)/);
    }
  });
});

describe('families from the decision log', () => {
  it('has the D38 breakpoints', () => {
    const px = (n) => readJson('src/semantic/shape.json').breakpoint[n].$value.value;
    expect(['sm', 'md', 'lg', 'xl', '2xl'].map(px)).toEqual([640, 768, 1024, 1280, 1536]);
  });

  it('has the D41 z-index layers in order', () => {
    const order = ['dropdown', 'sticky', 'overlay', 'modal', 'toast', 'tooltip'].map((n) => byName[`z-index.${n}`].value);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('has the D40 elevation scale xs to xl in both themes', () => {
    for (const s of ['xs', 'sm', 'md', 'lg', 'xl']) {
      const t = byName[`elevation.${s}`];
      expect(t.modes.light.value).toMatch(/oklch/);
      expect(t.modes.dark.value).not.toBe(t.modes.light.value);
    }
  });

  it('uses Geist and Geist Mono', () => {
    expect(byName['font.family.sans'].value).toMatch(/^Geist,/);
    expect(byName['font.family.mono'].value).toMatch(/^"Geist Mono",/);
  });
});

describe('CSS output', () => {
  const out = css();
  const defined = new Set([...out.matchAll(/(--baroni-[a-z0-9-]+)\s*:/g)].map((x) => x[1]));

  it('defines every variable it references', () => {
    const used = new Set([...out.matchAll(/var\((--baroni-[a-z0-9-]+)\)/g)].map((x) => x[1]));
    for (const v of used) expect(defined.has(v), `${v} is used but never defined`).toBe(true);
  });

  it('uses OKLCH for every color', () => {
    expect(out).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });

  it('switches themes by attribute and by OS setting', () => {
    expect(out).toContain('[data-theme="dark"]');
    expect(out).toContain('@media (prefers-color-scheme: dark)');
    expect(out).toContain('[data-density="compact"]');
    expect(out).toContain('[data-density="comfortable"]');
  });

  it('removes motion for users who prefer reduced motion', () => {
    const block = out.slice(out.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toContain('--baroni-motion-duration-md: 0ms');
    expect(block).toContain('--baroni-motion-stagger-sm: 0ms');
  });
});
