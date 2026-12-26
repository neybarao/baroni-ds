// Consistency checks for components. They turn the rules in AGENTS.md and docs/guidelines/ into
// failing tests, so a person or an AI agent cannot drift from them by accident.
// Escape hatch for one CSS line: end it with `/* baroni-allow: <reason> */`. Use it rarely and say why.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const read = (p) => readFileSync(p, 'utf8');

const LEVELS = { atoms: 'atom', molecules: 'molecule', organisms: 'organism' };
const STATUSES = ['experimental', 'beta', 'stable', 'deprecated'];
const REQUIRED_SPEC_KEYS = ['name', 'class', 'level', 'status', 'summary', 'import', 'attributes', 'tokens', 'accessibility', 'figma'];

const manifest = JSON.parse(read(`${REPO}packages/tokens/dist/json/tokens.manifest.json`));
const tokenVars = new Map(manifest.tokens.map((t) => [t.cssVar, t]));
const pkg = JSON.parse(read(`${PKG}package.json`));
const indexTs = read(`${PKG}src/index.ts`);

/** Every component folder: src/<level>/baroni-<name>/. */
const components = Object.keys(LEVELS).flatMap((dir) =>
  existsSync(`${PKG}src/${dir}`)
    ? readdirSync(`${PKG}src/${dir}`, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => ({ dir, folder: d.name, path: `${PKG}src/${dir}/${d.name}/` }))
    : [],
);

const pascal = (tag) => tag.replace(/^baroni-/, '').replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());

/** TypeScript sources of a component, without generated data files. */
const sources = (c) =>
  readdirSync(c.path)
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && !f.endsWith('-names.ts'))
    .map((f) => ({ file: `src/${c.dir}/${c.folder}/${f}`, text: read(c.path + f) }));

/** CSS lines inside css`...` blocks, with file and line number. Comments are kept for baroni-allow. */
function cssLines(file, text) {
  const out = [];
  for (const m of text.matchAll(/css`([\s\S]*?)`/g)) {
    const start = text.slice(0, m.index).split('\n').length;
    m[1].split('\n').forEach((line, i) => out.push({ where: `${file}:${start + i}`, line }));
  }
  return out;
}

const motionCss = read(`${PKG}src/motion/motion.css`);
const motion = JSON.parse(read(`${PKG}src/motion/motion.json`));

const allCss = [
  ...motionCss.split('\n').map((line, i) => ({ where: `src/motion/motion.css:${i + 1}`, line })),
  ...cssLines('src/shared/baroni-element.ts', read(`${PKG}src/shared/baroni-element.ts`)),
  ...components.flatMap((c) => sources(c).flatMap((s) => cssLines(s.file, s.text))),
];
const checked = allCss.filter((l) => !/baroni-allow:/.test(l.line));
const code = (line) => line.replace(/\/\*.*?\*\//g, '');
const violations = (re) => checked.filter((l) => re.test(code(l.line))).map((l) => `${l.where}  ${l.line.trim()}`);

describe('component folders', () => {
  it('finds the components', () => {
    expect(components.length).toBeGreaterThan(0);
  });

  it.each(components.map((c) => [c.folder, c]))('%s follows the folder convention', (_, c) => {
    expect(c.folder, 'folder name').toMatch(/^baroni-[a-z][a-z0-9-]*$/);
    const short = c.folder.replace(/^baroni-/, '');
    for (const f of ['component.json', 'index.ts', `${short}.ts`]) {
      expect(existsSync(c.path + f), `src/${c.dir}/${c.folder}/${f} is missing`).toBe(true);
    }
    expect(read(`${c.path}${short}.ts`), 'registers its tag').toContain(`defineElement('${c.folder}'`);
    // Extends BaroniElement directly, or another Baroni component class that does (baroni-drawer extends BaroniModal).
    const base = read(`${c.path}${short}.ts`).match(/extends (Baroni[A-Za-z]*)\b/)?.[1];
    expect(base, 'extends BaroniElement or a Baroni component').toBeTruthy();
    if (base !== 'BaroniElement') {
      const parent = components.find((o) => o !== c && read(`${o.path}${o.folder.replace(/^baroni-/, '')}.ts`).includes(`class ${base} extends BaroniElement`));
      expect(parent, `${base} must be a component class that extends BaroniElement`).toBeTruthy();
    }
  });

  it.each(components.map((c) => [c.folder, c]))('%s is exported, documented, tested and has a story', (_, c) => {
    const short = c.folder.replace(/^baroni-/, '');
    expect(indexTs, 'export from src/index.ts').toContain(`./${c.dir}/${c.folder}/index.js`);
    expect(pkg.exports[`./${short}`], `package.json exports "./${short}"`).toBeTruthy();
    expect(read(`${PKG}src/${c.dir}/README.md`), `listed in src/${c.dir}/README.md`).toContain(`\`${c.folder}\``);
    expect(existsSync(`${REPO}stories/components/${pascal(c.folder)}.stories.js`), 'Storybook story').toBe(true);
    expect(existsSync(`${REPO}tests/e2e/${short}.spec.js`), 'Playwright test').toBe(true);
  });
});

describe('component.json specs', () => {
  it.each(components.map((c) => [c.folder, c]))('%s has a complete spec that matches the code', (_, c) => {
    const spec = JSON.parse(read(`${c.path}component.json`));
    for (const k of REQUIRED_SPEC_KEYS) expect(spec, `component.json needs "${k}"`).toHaveProperty(k);
    expect(spec.name).toBe(c.folder);
    expect(spec.level).toBe(LEVELS[c.dir]);
    expect(STATUSES).toContain(spec.status);
    expect(spec.import).toBe(`@neybarao/baroni-components/${c.folder.replace(/^baroni-/, '')}`);
    expect(Array.isArray(spec.accessibility) && spec.accessibility.length > 0, 'accessibility notes').toBe(true);
    expect(spec.figma?.component, 'figma.component').toBeTruthy();

    const src = read(`${c.path}${c.folder.replace(/^baroni-/, '')}.ts`);
    expect(src).toContain(`class ${spec.class} `);
    // The JSDoc (@attr, @cssprop) and component.json describe the same public API.
    const jsdocAttrs = [...src.matchAll(/@attr ([a-z][a-z0-9-]*)/g)].map((m) => m[1]).sort();
    expect(Object.keys(spec.attributes).sort(), '@attr in the JSDoc vs attributes in component.json').toEqual(jsdocAttrs);
    const jsdocProps = [...src.matchAll(/@cssprop (--[a-z0-9-]+)/g)].map((m) => m[1]).sort();
    expect(Object.keys(spec.cssProperties ?? {}).sort(), '@cssprop vs cssProperties').toEqual(jsdocProps);
    // Every token family the spec lists exists.
    for (const pattern of spec.tokens) {
      const re = new RegExp(`^${pattern.replace(/[.]/g, '\\.').replace(/\*/g, '.+').replace(/\{([^}]+)\}/g, (_, a) => `(${a})`)}$`);
      expect(manifest.tokens.some((t) => re.test(t.name)), `token "${pattern}" in component.json does not exist`).toBe(true);
    }
  });
});

describe('component CSS', () => {
  it('reads the styles', () => {
    expect(allCss.length).toBeGreaterThan(50);
  });

  it('uses only existing semantic or component tokens, never primitives', () => {
    const publicProps = new Set([
      ...components.flatMap((c) => Object.keys(JSON.parse(read(`${c.path}component.json`)).cssProperties ?? {})),
      ...Object.keys(motion.cssProperties),
    ]);
    const bad = [];
    for (const l of checked) {
      for (const [, v] of code(l.line).matchAll(/var\((--baroni-[a-z0-9-]+)/g)) {
        const t = tokenVars.get(v);
        if (!t && !publicProps.has(v)) bad.push(`${l.where}  ${v} is not a token or a documented cssProperty`);
        else if (t?.tier === 'primitive') bad.push(`${l.where}  ${v} is a primitive token`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('has no hardcoded colors', () => {
    expect(
      violations(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(|:\s*(white|black|red|blue|green|gr[ae]y|silver)\b/i),
    ).toEqual([]);
  });

  it('has no hardcoded lengths or durations (use tokens)', () => {
    // px, rem and time values must come from tokens. 0, %, em, unitless numbers and keywords are fine.
    expect(violations(/(^|[^\w.-])(\d*\.?\d+)(px|rem|ms|s)\b/)).toEqual([]);
  });

  it('uses logical properties (RTL), never physical ones', () => {
    expect(
      violations(
        /(^|[\s;{])((margin|padding|border)-(left|right|top|bottom)(-[a-z]+)?|left|right|top|bottom|(min-|max-)?(width|height)|border-(top|bottom)-(left|right)-radius)\s*:|(text-align|float|clear)\s*:\s*(left|right)/,
      ),
    ).toEqual([]);
  });

  it('never uses !important outside the shared [hidden] rule', () => {
    expect(violations(/!important/).filter((v) => !v.includes(':host([hidden])') && !v.includes('display: none'))).toEqual([]);
  });
});

describe('ready-made animations', () => {
  it('motion.json, motion.css and the AnimationName type list the same animations', () => {
    const names = Object.keys(motion.animations).sort();
    const unique = (re, text) => [...new Set([...text.matchAll(re)].map((m) => m[1]))].sort();
    expect(unique(/@keyframes baroni-([a-z-]+)/g, motionCss)).toEqual(names);
    expect(unique(/^\[data-animate='([a-z-]+)'\] \{ animation-name/gm, motionCss).filter((n) => n !== 'none')).toEqual(names);
    expect(unique(/'([a-z-]+)'/g, read(`${PKG}src/motion/motion.ts`).match(/type AnimationName =([\s\S]*?);/)[1])).toEqual(names);
    const entrances = names.filter((n) => motion.animations[n].kind === 'entrance');
    expect(unique(/^\[data-animate-children='([a-z-]+)'\] > \* \{ animation-name/gm, motionCss)).toEqual(entrances);
  });

  it('documents every custom property it reads', () => {
    const read = [...new Set([...motionCss.matchAll(/--baroni-animate-[a-z]+/g)].map((m) => m[0]))].sort();
    expect(Object.keys(motion.cssProperties).sort()).toEqual(read);
  });
});

describe('contrast coverage', () => {
  // Every text color a component puts on a background must be checked by packages/tokens/contrast-pairs.json.
  // Disabled colors are exempt (WCAG 1.4.3 excludes inactive components).
  const { pairs } = JSON.parse(read(`${REPO}packages/tokens/contrast-pairs.json`));
  const byName = new Map(manifest.tokens.map((t) => [t.name, t]));
  const semantic = (name) => {
    let t = byName.get(name);
    while (t && t.tier === 'component' && typeof t.source === 'string' && /^\{.+\}$/.test(t.source)) {
      name = t.source.slice(1, -1);
      t = byName.get(name);
    }
    return name;
  };
  const listed = (fg, bg) => pairs.some((p) => p.foreground === fg && p.background === bg && p.min >= 4.5);
  const TRANSPARENT = 'color.background.none';
  const PAGE = ['color.background.canvas', 'color.background.surface'];

  const textTokens = manifest.tokens.filter(
    (t) => t.tier === 'component' && t.type === 'color' && /\.text\./.test(t.name) && !/disabled/.test(t.name),
  );

  it.each(textTokens.map((t) => [t.name, t]))('%s is in contrast-pairs.json', (_, t) => {
    const bgName = t.name.replace('.text.', '.background.');
    const fg = semantic(t.name);
    const bg = byName.has(bgName) ? semantic(bgName) : TRANSPARENT;
    const ok = bg === TRANSPARENT ? PAGE.some((p) => listed(fg, p)) : listed(fg, bg);
    expect(ok, `add { "foreground": "${fg}", "background": "${bg === TRANSPARENT ? PAGE[1] : bg}", "min": 4.5 } to contrast-pairs.json`).toBe(true);
  });
});
