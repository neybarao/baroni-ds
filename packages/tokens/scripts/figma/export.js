// Converts the built token manifest into Figma Variables payloads and ready-to-run Plugin API
// scripts (dist/figma/run-*.js). An agent runs them in order through the Figma MCP `use_figma` tool.
// The repository stays the source of truth (D26): Figma is updated from here, never the other way.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { converter } from 'culori';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = `${ROOT}dist/figma/`;
const toRgb = converter('rgb');
const { tokens } = JSON.parse(await readFile(`${ROOT}dist/json/tokens.manifest.json`, 'utf8'));

export const COLLECTIONS = {
  Primitives: ['Value'],
  Theme: ['Light', 'Dark'],
  Density: ['Default', 'Compact', 'Comfortable'], // first mode is Figma's default
  Semantic: ['Value'],
  Component: ['Value'],
};
// Collection order matters: aliases must point at variables that already exist.
const ORDER = ['Primitives', 'Density', 'Theme', 'Semantic', 'Component'];

const collectionOf = (t) => {
  if (t.tier === 'primitive') return 'Primitives';
  if (t.tier === 'component') return 'Component';
  if (t.modes?.light) return 'Theme';
  if (t.modes?.default) return 'Density';
  return 'Semantic';
};
const figmaName = (name) => name.replaceAll('.', '/');
const byName = Object.fromEntries(tokens.map((t) => [t.name, t]));

const TYPE = { color: 'COLOR', dimension: 'FLOAT', fontWeight: 'FLOAT', number: 'FLOAT', duration: 'FLOAT', fontFamily: 'STRING', cubicBezier: 'STRING' };

function scopesFor(t, collection) {
  if (collection === 'Primitives') return [];
  const n = t.name;
  if (t.type === 'color') {
    if (/\.(text|placeholder|on-brand|on-solid)$|^color\.text\./.test(n) || /feedback\.\w+\.(text|on-solid)$/.test(n)) return ['TEXT_FILL'];
    if (/\.text\.[a-z-]+$|\.disabled\.text$/.test(n) && t.tier === 'component') return ['TEXT_FILL', 'SHAPE_FILL']; // component text colors also color icons
    if (/border|focus-ring\.color/.test(n)) return ['STROKE_COLOR'];
    if (/^color\.brand\./.test(n)) return ['ALL_FILLS', 'STROKE_COLOR'];
    return ['FRAME_FILL', 'SHAPE_FILL'];
  }
  if (t.type === 'fontFamily') return ['FONT_FAMILY'];
  if (t.type === 'fontWeight') return ['FONT_WEIGHT'];
  if (t.type === 'dimension') {
    if (/line-height/.test(n)) return ['LINE_HEIGHT'];
    if (/(\.size$|font-size)/.test(n)) return ['FONT_SIZE'];
    if (/radius/.test(n)) return ['CORNER_RADIUS'];
    if (/border-width|ring\.width|spinner\.width/.test(n)) return ['STROKE_FLOAT'];
    if (/height|icon\.size|size\.(icon|avatar)|icon-size|avatar\.size|spinner\.size|circle-size|rect-height|thumb-size|remove-size|stepper\.size|toggle\.size|cell-size|nav-size|indicator-width|tick-width|handle-width|thumbnail-size|indicator-size|connector-min-size|connector-width|icon-box|max-width/.test(n)) return ['WIDTH_HEIGHT'];
    if (/^space\.|padding|gap|offset|margin|indent/.test(n)) return ["GAP"];
    return []; // breakpoints, letter-spacing: reference only
  }
  if (/opacity/.test(n)) return ['OPACITY'];
  return []; // motion, z-index: reference only
}

function value(source, t) {
  if (typeof source === 'string' && /^\{.+\}$/.test(source)) {
    const ref = source.slice(1, -1);
    const target = byName[ref];
    if (!target) throw new Error(`${t.name}: unknown reference ${ref}`);
    return { alias: [collectionOf(target), figmaName(ref)] };
  }
  switch (t.type) {
    case 'color': {
      const [l, c, h] = source.components;
      const { r, g, b } = toRgb({ mode: 'oklch', l, c, h });
      const ch = (x) => Number(Math.min(1, Math.max(0, x)).toFixed(5));
      return { r: ch(r), g: ch(g), b: ch(b), a: source.alpha ?? 1 };
    }
    case 'dimension':
      return source.unit === 'em' ? Number((source.value * 100).toFixed(2)) : source.value; // em -> percent
    case 'duration':
      return source.value; // ms
    case 'fontFamily':
      return Array.isArray(source) ? source[0] : source;
    case 'cubicBezier':
      return `cubic-bezier(${source.join(', ')})`;
    case 'number':
      return /opacity/.test(t.name) ? Number((source * 100).toFixed(2)) : source; // Figma opacity variables are percent
    default:
      return source;
  }
}

const MODE_KEYS = { Theme: { Light: 'light', Dark: 'dark' }, Density: { Compact: 'compact', Default: 'default', Comfortable: 'comfortable' } };

const payloads = Object.fromEntries(ORDER.map((c) => [c, { collection: c, modes: COLLECTIONS[c], variables: [] }]));

for (const t of tokens) {
  if (t.type === 'shadow') continue; // elevation becomes effect styles (below)
  const c = collectionOf(t);
  const type = TYPE[t.type];
  if (!type) throw new Error(`${t.name}: no Figma type for ${t.type}`);
  const values = {};
  for (const mode of COLLECTIONS[c]) {
    const key = MODE_KEYS[c]?.[mode];
    values[mode] = value(key ? t.modes[key].source : t.source, t);
  }
  const description = [t.description, t.type === 'dimension' && /letter-spacing/.test(t.name) ? 'Value in % of font size.' : '', t.type === 'duration' ? 'Value in ms.' : ''].filter(Boolean).join(' ');
  payloads[c].variables.push({ name: figmaName(t.name), type, scopes: scopesFor(t, c), web: `var(${t.cssVar})`, description, values });
}

// Elevation: one Theme color variable per shadow layer (alpha differs per theme) and one effect style per level.
const effectStyles = [];
for (const t of tokens.filter((t) => t.type === 'shadow')) {
  const level = t.name.split('.')[1];
  const light = t.modes.light.source;
  const dark = t.modes.dark.source;
  const layers = light.map((layer, i) => {
    const varName = `elevation/${level}/shadow-${i + 1}`;
    payloads.Theme.variables.push({
      name: varName,
      type: 'COLOR',
      scopes: ['EFFECT_COLOR'],
      web: `var(${t.cssVar})`,
      description: `Color of shadow layer ${i + 1} of elevation ${level}.`,
      values: { Light: value(layer.color, { type: 'color' }), Dark: value(dark[i].color, { type: 'color' }) },
    });
    return { color: varName, x: layer.offsetX.value, y: layer.offsetY.value, blur: layer.blur.value, spread: layer.spread.value };
  });
  effectStyles.push({ name: `elevation/${level}`, description: `${t.description ?? ''} CSS: ${t.cssVar}`.trim(), layers });
}

// Text styles: font size and line-height bound to Semantic variables.
const textStyles = [];
for (const size of ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl']) {
  textStyles.push({ name: `text/${size}`, family: 'font/family/sans', weight: 'text/weight/regular', size: `text/${size}/size`, lineHeight: `text/${size}/line-height`, letterSpacing: 0 });
}
for (const h of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']) {
  textStyles.push({ name: `heading/${h}`, family: 'font/family/sans', weight: 'heading/weight', size: `heading/${h}/size`, lineHeight: `heading/${h}/line-height`, letterSpacing: value(byName['font.letter-spacing.tight'].source, byName['font.letter-spacing.tight']) });
}

await mkdir(OUT, { recursive: true });
const template = await readFile(new URL('./sync-variables.plugin.js', import.meta.url), 'utf8');
const stylesTemplate = await readFile(new URL('./sync-styles.plugin.js', import.meta.url), 'utf8');
let step = 1;
for (const c of ORDER) {
  const p = payloads[c];
  const file = `run-${step++}-${c.toLowerCase()}.js`;
  await writeFile(`${OUT}${c.toLowerCase()}.json`, JSON.stringify(p, null, 2) + '\n');
  await writeFile(`${OUT}${file}`, template.replace('__PAYLOAD__', JSON.stringify(p)));
}
await writeFile(`${OUT}styles.json`, JSON.stringify({ effectStyles, textStyles }, null, 2) + '\n');
await writeFile(`${OUT}run-${step}-styles.js`, stylesTemplate.replace('__PAYLOAD__', JSON.stringify({ effectStyles, textStyles })));

const total = Object.values(payloads).reduce((n, p) => n + p.variables.length, 0);
console.log(`Figma payloads: ${total} variables in ${ORDER.length} collections, ${effectStyles.length} effect styles, ${textStyles.length} text styles -> dist/figma/`);
