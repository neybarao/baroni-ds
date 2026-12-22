// The theme a visitor builds on the site (landing page and playground): palette, contrast report and exports.
// Everything is computed from the system's own files, with the generator that builds its tokens. Runs in the
// browser and in the tests.
import { converter, formatHex, parse, wcagContrast } from 'culori';
import { generatePalette, STEPS } from '../../../packages/tokens/scripts/lib/palette.js';
import light from '../../../packages/tokens/src/semantic/color.light.json' with { type: 'json' };
import dark from '../../../packages/tokens/src/semantic/color.dark.json' with { type: 'json' };
import primitives from '../../../packages/tokens/src/primitive/color.json' with { type: 'json' };
import { pairs } from './pairs.js';

export const DEFAULT_SEED = '#6855d7';
/** The landing page starts with pure grays, so the components and the brand color stand out. */
export const LANDING_TINT = 0;
export const DEFAULTS = { seed: DEFAULT_SEED, tint: 12, font: 'geist', radius: 'default', pill: false, shadows: true, density: 'default' };

/** Fonts offered in the playground. All are free for commercial use (SIL Open Font License 1.1). */
export const FONTS = {
  geist: { label: 'Geist' },
  inter: { label: 'Inter', stack: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif', pkg: '@fontsource-variable/inter' },
  figtree: { label: 'Figtree', stack: '"Figtree Variable", Figtree, ui-sans-serif, system-ui, sans-serif', pkg: '@fontsource-variable/figtree' },
  serif: { label: 'Source Serif 4', stack: '"Source Serif 4 Variable", "Source Serif 4", ui-serif, Georgia, serif', pkg: '@fontsource-variable/source-serif-4' },
  system: { label: 'System font', stack: 'system-ui, sans-serif' },
};

// Corner styles as primitive steps of the base-4 grid.
const RADII = {
  sharp: { xs: 0, sm: 0, md: 0, lg: 0, xl: 0, '2xl': 0 },
  default: { xs: 2, sm: 4, md: 8, lg: 12, xl: 16, '2xl': 24 },
  round: { xs: 4, sm: 8, md: 16, lg: 20, xl: 24, '2xl': 32 },
};
const toOklch = converter('oklch');
const DENSITIES = ['compact', 'default', 'comfortable'];

/** Fills in defaults and drops anything that is not a valid choice (themes also arrive in shared links). */
export function normalize(input = {}) {
  const t = { ...DEFAULTS, ...input };
  const tint = Math.round(Number(t.tint));
  return {
    seed: /^#[0-9a-f]{6}$/i.test(t.seed) ? t.seed.toLowerCase() : DEFAULTS.seed,
    tint: tint >= 0 && tint <= 30 ? tint : DEFAULTS.tint,
    font: Object.hasOwn(FONTS, t.font) ? t.font : DEFAULTS.font,
    radius: Object.hasOwn(RADII, t.radius) ? t.radius : DEFAULTS.radius,
    pill: t.pill === true || t.pill === '1',
    shadows: !(t.shadows === false || t.shadows === '0'),
    density: DENSITIES.includes(t.density) ? t.density : DEFAULTS.density,
  };
}

/** The choices that differ from the defaults, as a query string. */
export function toQuery(theme) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(normalize(theme))) if (v !== DEFAULTS[k]) q.set(k, typeof v === 'boolean' ? String(Number(v)) : String(v).replace('#', ''));
  return q.toString();
}
export function fromQuery(query) {
  const raw = Object.fromEntries(new URLSearchParams(query));
  if (raw.seed) raw.seed = `#${raw.seed}`;
  return normalize(raw);
}

/** Any CSS color the visitor types (hex with or without #, rgb(), oklch()...) as hex, or null. */
export function toHex(text) {
  const value = text.trim();
  const color = parse(value) ?? parse(`#${value}`);
  return color ? formatHex(color) : null;
}

const lookup = (tree, name) => name.split('.').reduce((node, key) => node?.[key], tree)?.$value;

/** Hex of a color token in a theme, with the brand and neutral scales replaced by the visitor's. */
function resolve(name, semantic, palette) {
  const [, group, step] = name.split('.');
  if (palette[group]?.[step]) return palette[group][step].hex;
  const value = lookup(semantic, name) ?? lookup(primitives, name);
  if (value === undefined) throw new Error(`Unknown color token: ${name}`);
  return typeof value === 'string' ? resolve(value.slice(1, -1), semantic, palette) : value.hex;
}

/** Every pair of contrast-pairs.json in both themes, measured with this palette. */
export function contrastReport(palette) {
  return [['light', light], ['dark', dark]].flatMap(([theme, semantic]) =>
    pairs.map(({ foreground, background, min }) => {
      const fg = resolve(foreground, semantic, palette);
      const bg = resolve(background, semantic, palette);
      const ratio = wcagContrast(fg, bg);
      return { theme, foreground, background, fg, bg, min, ratio, pass: ratio >= min };
    }),
  );
}

/** @returns {{ brand: object, neutral: object, exact: boolean }} exact: the chosen color itself is one of the steps */
export function paletteFor(seed, tint = DEFAULTS.tint) {
  const neutral = generatePalette(seed, { chroma: tint / 1000 });
  const passes = (brand) => contrastReport({ brand, neutral }).every((p) => p.pass);
  const pinned = generatePalette(seed, { pinSeed: true });
  if (passes(pinned)) return { brand: pinned, neutral, exact: true };
  // Keep the hue and chroma. In some hues (greens) step 600 comes out slightly too light, so darken it until all pairs pass.
  let brand = generatePalette(seed);
  const { c, h = 0 } = toOklch(seed);
  for (let l = 0.515; l >= 0.49 && !passes(brand); l -= 0.005) brand = generatePalette(`oklch(${l} ${c} ${h})`, { pinSeed: true });
  return { brand, neutral, exact: false };
}

const oklch = ({ l, c, h }) => `oklch(${l} ${c} ${h})`;
const scale = (name, steps) => Object.entries(steps).map(([step, color]) => `  --baroni-color-${name}-${step}: ${oklch(color)};`);

/** CSS that restyles the system: only what differs from the defaults. Empty when nothing changed. */
export function themeCss(input, palette) {
  const theme = normalize(input);
  palette ??= paletteFor(theme.seed, theme.tint);
  const lines = [];
  if (theme.seed !== DEFAULTS.seed) lines.push(...scale('brand', palette.brand));
  if (theme.seed !== DEFAULTS.seed || theme.tint !== DEFAULTS.tint) lines.push(...scale('neutral', palette.neutral));
  if (theme.font !== 'geist') lines.push(`  --baroni-font-family-sans: ${FONTS[theme.font].stack};`);
  if (theme.radius !== 'default') for (const [size, step] of Object.entries(RADII[theme.radius])) lines.push(`  --baroni-radius-${size}: var(--baroni-dimension-${step});`);
  const blocks = lines.length ? [`:root {\n${lines.join('\n')}\n}`] : [];
  // Component tokens are set again on every themed area, so the override is too.
  if (theme.pill) blocks.push(':root,\n[data-theme],\n[data-density] {\n  --baroni-button-radius: var(--baroni-radius-full);\n}');
  if (!theme.shadows) {
    const flat = ['xs', 'sm', 'md', 'lg', 'xl'].map((s) => `  --baroni-elevation-${s}: var(--baroni-elevation-none);`).join('\n');
    blocks.push(`:root:root,\n[data-theme][data-theme] {\n${flat}\n}`);
  }
  return blocks.length ? `${blocks.join('\n\n')}\n` : '';
}

/** design.md: the same theme as rules for a person or an AI agent, with the CSS to reproduce it. */
export function designMd(input, name = 'My brand') {
  const theme = normalize(input);
  const palette = paletteFor(theme.seed, theme.tint);
  const report = contrastReport(palette);
  const font = FONTS[theme.font];
  const css = themeCss(theme, palette);
  const corners = { sharp: 'Square corners everywhere.', default: 'Slightly rounded corners (8px on controls, 12px on cards).', round: 'Generous corners (16px on controls, 20px on cards).' };
  const spacing = { compact: 'Compact: dense, for tools people use all day.', default: 'Default.', comfortable: 'Comfortable: larger controls and more space.' };
  const attribute = theme.density === 'default' ? '<html>' : `<html data-density="${theme.density}">`;
  return `# ${name.replace(/[\r\n]+/g, ' ').trim() || 'My brand'}: design.md

A theme for the Baroni Design System. It changes tokens only: components, their API and their behavior stay the same.

## Apply it

1. Load \`@neybarao/baroni-tokens/tokens.css\`, then the CSS at the end of this file.
2. Set the density on the page: \`${attribute}\`.
3. Light and dark follow the operating system. Force one with \`data-theme="light"\` or \`data-theme="dark"\`.${font.pkg ? `\n4. Load the font, for example with the \`${font.pkg}\` package (SIL Open Font License 1.1).` : ''}

## Color

- Brand color: \`${theme.seed}\`. ${palette.exact ? 'It is one of the steps below, unchanged.' : 'The scale takes its hue. The color itself is not a step, because text on it or next to it would fall below WCAG AA.'}
- Grays: ${theme.tint === 0 ? 'pure, with no tint.' : `tinted with the hue of the brand color (chroma ${theme.tint / 1000}).`}
- Contrast: ${report.filter((p) => p.pass).length} of ${report.length} checked pairs meet WCAG AA, in light and dark.

| Step | Brand | Neutral |
| --- | --- | --- |
${STEPS.map((s) => `| ${s} | \`${palette.brand[s].hex}\` | \`${palette.neutral[s].hex}\` |`).join('\n')}

## Type

${font.label}${font.stack ? '' : ', the default of the system'}. Code uses Geist Mono.

## Shape and space

- ${corners[theme.radius]}${theme.pill ? ' Buttons are fully rounded.' : ''}
- ${theme.shadows ? 'Raised surfaces have a soft shadow.' : 'No shadows: borders and surface colors separate layers.'}
- Density: ${spacing[theme.density]}

## Rules

- Use semantic tokens (\`--baroni-color-text-primary\`, \`--baroni-color-brand-default\`) or component tokens. Never use the steps above directly in a component.
- One primary button per view. Use the secondary, tertiary and ghost variants for the rest.
- Do not write colors, sizes or radii by hand. If a value is missing, add a token.
- To change the brand color, generate the scale again. Do not edit single steps.

## CSS

\`\`\`css
${css.trim() || '/* This theme uses the defaults of the system. No extra CSS is needed. */'}
\`\`\`
`;
}
