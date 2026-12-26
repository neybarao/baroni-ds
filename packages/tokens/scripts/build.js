// Builds the DTCG token source into CSS custom properties (rem), JSON and an agent-readable manifest.
// Modes: light/dark color + elevation, compact/default/comfortable density, reduced motion.
import StyleDictionary from 'style-dictionary';
import { formattedVariables } from 'style-dictionary/utils';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const DIST = `${ROOT}dist/`;
const PREFIX = 'baroni';
const BASE_PX = 16;

/** Tokens whose dimensions stay in px in code (1px hairlines stay crisp at any root font size). */
const KEEP_PX = [['dimension', '1']];
/** Mode files, one per mode. Everything else in src/ is mode-independent. */
const MODE_FILES = /(color|elevation)\.(light|dark)\.json$|density\.(compact|default|comfortable)\.json$/;

const isMode = (token) => MODE_FILES.test(token.filePath);
const keepsPx = (token) => KEEP_PX.some((p) => p.every((seg, i) => token.path[i] === seg));

// ---------- value transforms ----------

const num = (n) => Number(Number(n).toFixed(4)).toString();

function cssColor(v) {
  if (typeof v === 'string') return v;
  if (v.colorSpace !== 'oklch') throw new Error(`Only oklch colors are supported, got ${v.colorSpace}`);
  const [l, c, h] = v.components;
  const alpha = v.alpha ?? 1;
  return `oklch(${num(l)} ${num(c)} ${num(h)}${alpha === 1 ? '' : ` / ${num(alpha)}`})`;
}

function dimension(v, { rem }) {
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  const { value, unit } = v;
  if (value === 0) return '0';
  if (unit === 'px' && rem) return `${num(value / BASE_PX)}rem`;
  return `${num(value)}${unit}`;
}

StyleDictionary.registerTransform({
  name: 'baroni/color',
  type: 'value',
  filter: (t) => t.$type === 'color',
  transform: (t) => cssColor(t.$value),
});

StyleDictionary.registerTransform({
  name: 'baroni/dimension',
  type: 'value',
  filter: (t) => t.$type === 'dimension',
  transform: (t) => dimension(t.$value, { rem: !keepsPx(t) }),
});

StyleDictionary.registerTransform({
  name: 'baroni/duration',
  type: 'value',
  filter: (t) => t.$type === 'duration',
  transform: (t) => (typeof t.$value === 'object' ? `${num(t.$value.value)}${t.$value.unit}` : String(t.$value)),
});

StyleDictionary.registerTransform({
  name: 'baroni/cubic-bezier',
  type: 'value',
  filter: (t) => t.$type === 'cubicBezier',
  transform: (t) => (Array.isArray(t.$value) ? `cubic-bezier(${t.$value.map(num).join(', ')})` : t.$value),
});

StyleDictionary.registerTransform({
  name: 'baroni/font-family',
  type: 'value',
  filter: (t) => t.$type === 'fontFamily',
  transform: (t) =>
    // Quote family names with spaces; generic families (sans-serif, ui-monospace...) must stay unquoted.
    Array.isArray(t.$value) ? t.$value.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ') : t.$value,
});

StyleDictionary.registerTransform({
  name: 'baroni/shadow',
  type: 'value',
  filter: (t) => t.$type === 'shadow',
  transform: (t) => {
    const layers = Array.isArray(t.$value) ? t.$value : [t.$value];
    return layers
      .map((s) => {
        const d = (x) => dimension(x, { rem: false });
        return `${s.inset ? 'inset ' : ''}${d(s.offsetX)} ${d(s.offsetY)} ${d(s.blur)} ${d(s.spread)} ${cssColor(s.color)}`;
      })
      .join(', ');
  },
});

StyleDictionary.registerTransformGroup({
  name: 'baroni/css',
  transforms: ['name/kebab', 'baroni/color', 'baroni/dimension', 'baroni/duration', 'baroni/cubic-bezier', 'baroni/font-family', 'baroni/shadow'],
});

// ---------- formats ----------

StyleDictionary.registerFormat({
  name: 'baroni/css',
  format: ({ dictionary, options }) => {
    const vars = formattedVariables({ format: 'css', dictionary, outputReferences: true, usesDtcg: true });
    const indent = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');
    let out = `/* ${options.title} */\n${options.selector} {\n${vars}\n}\n`;
    if (options.media) {
      out += `\n@media ${options.media} {\n  ${options.mediaSelector} {\n${indent(vars, 2)}\n  }\n}\n`;
    }
    if (options.reducedMotion) {
      const durations = dictionary.allTokens.filter((t) => t.path[0] === 'motion' && ['duration', 'stagger'].includes(t.path[1]));
      out += `\n@media (prefers-reduced-motion: reduce) {\n  :root {\n${durations.map((t) => `    --${t.name}: 0ms;`).join('\n')}\n  }\n}\n`;
    }
    return out;
  },
});

const tier = (t) =>
  t.filePath.includes('/primitive/') ? 'primitive' : t.filePath.includes('/component/') ? 'component' : 'semantic';

StyleDictionary.registerFormat({
  name: 'baroni/manifest',
  format: ({ dictionary }) => {
    const tokens = dictionary.allTokens.map((t) => ({
      name: t.path.join('.'),
      cssVar: `--${t.name}`,
      type: t.$type,
      tier: tier(t),
      value: t.$value,
      source: t.original.$value,
      ...(t.$description ? { description: t.$description } : {}),
    }));
    return JSON.stringify(tokens, null, 2) + '\n';
  },
});

// ---------- builds ----------

/** Paths of the given mode files. */
function sourceFor(modeFiles) {
  return modeFiles.map((f) => `${ROOT}src/semantic/${f}`);
}

const DEFAULT_MODES = ['color.light.json', 'elevation.light.json', 'density.default.json'];

const builds = [
  {
    name: 'base',
    modes: DEFAULT_MODES,
    filter: (t) => !isMode(t) && tier(t) !== 'component',
    options: { title: 'Primitive and mode-independent semantic tokens', selector: ':root', reducedMotion: true },
  },
  {
    // Component tokens point at theme and density tokens. Custom properties resolve where they are
    // declared, so they are re-declared on every element that sets a mode: a [data-theme="dark"] or
    // [data-density="compact"] section inside a page then updates its components too.
    name: 'components',
    modes: DEFAULT_MODES,
    filter: (t) => tier(t) === 'component',
    options: { title: 'Component tokens', selector: ':root,\n[data-theme],\n[data-density]' },
  },
  {
    name: 'theme-light',
    modes: DEFAULT_MODES,
    filter: (t) => /(color|elevation)\.light\.json$/.test(t.filePath),
    options: { title: 'Light theme (default)', selector: ':root,\n[data-theme="light"]' },
  },
  {
    name: 'theme-dark',
    modes: ['color.dark.json', 'elevation.dark.json', 'density.default.json'],
    filter: (t) => /(color|elevation)\.dark\.json$/.test(t.filePath),
    options: {
      title: 'Dark theme: data-theme="dark", or the OS setting when no theme is forced',
      selector: '[data-theme="dark"]',
      media: '(prefers-color-scheme: dark)',
      mediaSelector: ':root:not([data-theme="light"])',
    },
  },
  ...['compact', 'default', 'comfortable'].map((d) => ({
    name: `density-${d}`,
    modes: ['color.light.json', 'elevation.light.json', `density.${d}.json`],
    filter: (t) => t.filePath.endsWith(`density.${d}.json`),
    options: {
      title: `Density: ${d}`,
      selector: d === 'default' ? ':root,\n[data-density="default"]' : `[data-density="${d}"]`,
    },
  })),
];

await rm(DIST, { recursive: true, force: true });

for (const b of builds) {
  const modeGlobs = sourceFor(b.modes);
  const sd = new StyleDictionary({
    // Cross-part references (e.g. component -> theme colors) are intentional; tests check that
    // every var() in the bundle is defined and that no token collides.
    log: { verbosity: 'silent', warnings: 'disabled' },
    usesDtcg: true,
    source: [
      `${ROOT}src/primitive/**/*.json`,
      `${ROOT}src/component/**/*.json`,
      ...['space', 'shape', 'typography', 'motion', 'icon'].map((f) => `${ROOT}src/semantic/${f}.json`),
      ...modeGlobs,
    ],
    platforms: {
      css: {
        transformGroup: 'baroni/css',
        prefix: PREFIX,
        buildPath: `${DIST}css/parts/`,
        files: [{ destination: `${b.name}.css`, format: 'baroni/css', filter: b.filter, options: b.options }],
      },
      manifest: {
        transformGroup: 'baroni/css',
        prefix: PREFIX,
        buildPath: `${DIST}json/parts/`,
        files: [{ destination: `${b.name}.json`, format: 'baroni/manifest', filter: b.filter }],
      },
    },
  });
  await sd.buildAllPlatforms();
}

// ---------- bundle ----------

const header = `/**\n * Baroni Design System tokens. GENERATED, do not edit.\n * Source: packages/tokens/src (W3C DTCG JSON).\n * Themes: [data-theme="light|dark"] (defaults to the OS setting).\n * Density: [data-density="compact|default|comfortable"].\n */\n`;
const order = ['base', 'components', 'theme-light', 'theme-dark', 'density-default', 'density-compact', 'density-comfortable'];
const parts = await Promise.all(order.map((n) => readFile(`${DIST}css/parts/${n}.css`, 'utf8')));
// Native controls (scrollbars, time and date inputs, their pickers) follow the theme too (D112).
const colorScheme = `
/* Native controls follow the theme */
:root,
[data-theme="light"] {
  color-scheme: light;
}
[data-theme="dark"] {
  color-scheme: dark;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
  }
}
`;
await writeFile(`${DIST}css/tokens.css`, header + parts.join('\n') + colorScheme);

// Manifest: one entry per token, with a value per mode where it varies.
const load = async (n) => JSON.parse(await readFile(`${DIST}json/parts/${n}.json`, 'utf8'));
const [base, components, light, dark, dDefault, dCompact, dComfortable] = await Promise.all(order.map(load));
const byName = (list) => Object.fromEntries(list.map((t) => [t.name, t]));
const darkMap = byName(dark);
const compactMap = byName(dCompact);
const comfortableMap = byName(dComfortable);

const withModes = [
  ...[...base, ...components].map((t) => ({ ...t, modes: null })),
  ...light.map((t) => ({ ...t, value: undefined, source: undefined, modes: { light: { value: t.value, source: t.source }, dark: { value: darkMap[t.name].value, source: darkMap[t.name].source } } })),
  ...dDefault.map((t) => ({
    ...t,
    value: undefined,
    source: undefined,
    modes: {
      compact: { value: compactMap[t.name].value, source: compactMap[t.name].source },
      default: { value: t.value, source: t.source },
      comfortable: { value: comfortableMap[t.name].value, source: comfortableMap[t.name].source },
    },
  })),
].map(({ modes, ...t }) => (modes ? { ...t, modes } : t));

await mkdir(`${DIST}json`, { recursive: true });
await writeFile(
  `${DIST}json/tokens.manifest.json`,
  JSON.stringify(
    {
      $description: 'Every Baroni token with its CSS variable, tier, type, resolved value per mode and DTCG source value. Generated for tools and AI agents.',
      prefix: PREFIX,
      modes: { theme: ['light', 'dark'], density: ['compact', 'default', 'comfortable'] },
      tokens: withModes,
    },
    null,
    2,
  ) + '\n',
);

console.log(`Tokens built: ${withModes.length} tokens -> dist/css/tokens.css, dist/json/tokens.manifest.json`);
