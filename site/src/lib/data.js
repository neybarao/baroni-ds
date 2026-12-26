// Reads the design system's own machine-readable sources, so the docs never drift from the code:
// the token manifest (built by packages/tokens) and every component's component.json.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const manifestPath = join(repoRoot, 'packages/tokens/dist/json/tokens.manifest.json');
if (!existsSync(manifestPath)) throw new Error('Token manifest missing: run `npm run build:tokens` first.');

export const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
export const tokens = manifest.tokens;
export const byName = Object.fromEntries(tokens.map((t) => [t.name, t]));

/** Tokens whose name starts with `prefix.`, in source order. */
export const group = (prefix) => tokens.filter((t) => t.name.startsWith(`${prefix}.`));

/** Every component.json, keyed by tag name. */
export const components = {};
for (const level of ['atoms', 'molecules', 'organisms']) {
  const dir = join(repoRoot, 'packages/components/src', level);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    const file = join(dir, name, 'component.json');
    if (existsSync(file)) components[name] = { ...JSON.parse(readFileSync(file, 'utf8')), _path: `packages/components/src/${level}/${name}/component.json` };
  }
}

/** The ready-made animations (motion.json). */
export const motion = JSON.parse(readFileSync(join(repoRoot, 'packages/components/src/motion/motion.json'), 'utf8'));

/** Icon names, read from the generated icon-names.ts. */
export const iconNames = [
  ...readFileSync(join(repoRoot, 'packages/components/src/atoms/baroni-icon/icon-names.ts'), 'utf8')
    .match(/ICON_NAMES = \[([\s\S]*?)\]/)[1]
    .matchAll(/"([^"]+)"/g),
].map((m) => m[1]);

/**
 * Expands a component.json token pattern (`button.height.*`, `button.{primary|ghost}.text.default`)
 * into the matching manifest tokens.
 */
export function expandPattern(pattern) {
  const re = new RegExp(
    `^${pattern
      .replace(/[.]/g, '\\.')
      .replace(/\{([^}]+)\}/g, (_, alts) => `(${alts})`)
      .replace(/\*/g, '.+')}$`,
  );
  return tokens.filter((t) => re.test(t.name));
}

/** Readable value: the alias it points to (`neutral.950`) or the raw value. */
export function shortValue(mode) {
  if (!mode) return '';
  const { source, value } = mode;
  if (typeof source === 'string' && source.startsWith('{')) return source.slice(1, -1).replace(/^color\./, '').replace(/^dimension\./, '');
  if (source && typeof source === 'object' && 'unit' in source) return `${source.value}${source.unit}`;
  if (source && typeof source === 'object' && source.hex) return source.hex;
  return String(value);
}

/** px value of a dimension token in a density mode (follows aliases). */
export function px(token, density = 'default') {
  const resolve = (s) => {
    if (typeof s === 'string' && s.startsWith('{')) {
      const t = byName[s.slice(1, -1)];
      if (!t) return s;
      return resolve(t.modes ? (t.modes[density] ?? t.modes.default)?.source : t.source);
    }
    return s;
  };
  const v = resolve(token.modes ? (token.modes[density] ?? token.modes.default)?.source : token.source);
  return v && typeof v === 'object' && 'unit' in v ? `${v.value}${v.unit}` : '';
}
