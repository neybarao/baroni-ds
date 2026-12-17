import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const readJson = (rel) => JSON.parse(readFileSync(`${ROOT}${rel}`, 'utf8'));
export const manifest = () => readJson('dist/json/tokens.manifest.json');
export const css = () => readFileSync(`${ROOT}dist/css/tokens.css`, 'utf8');

/** All source JSON files, relative to the package root. */
export function sourceFiles() {
  const out = [];
  for (const dir of ['primitive', 'semantic', 'component']) {
    for (const f of readdirSync(`${ROOT}src/${dir}`)) if (f.endsWith('.json')) out.push(`src/${dir}/${f}`);
  }
  return out;
}

/** Flattens a DTCG tree into [{ name, token, type }] with inherited $type. */
export function flatten(tree, path = [], inheritedType) {
  const out = [];
  const type = tree.$type ?? inheritedType;
  if ('$value' in tree) return [{ name: path.join('.'), token: tree, type }];
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith('$') || typeof v !== 'object' || v === null) continue;
    out.push(...flatten(v, [...path, k], type));
  }
  return out;
}

/** Map of token name -> token for one full mode combination. */
export function resolveTree(files) {
  const all = new Map();
  for (const f of files) for (const t of flatten(readJson(f))) all.set(t.name, t);
  const resolve = (value, seen = new Set()) => {
    if (typeof value === 'string' && /^\{[^}]+\}$/.test(value)) {
      const ref = value.slice(1, -1);
      if (seen.has(ref)) throw new Error(`Circular reference: ${ref}`);
      const target = all.get(ref);
      if (!target) throw new Error(`Unknown reference: ${ref}`);
      return resolve(target.token.$value, new Set([...seen, ref]));
    }
    return value;
  };
  return { all, resolve };
}

export const MODE_FILE = /(color|elevation)\.(light|dark)\.json$|density\.(compact|default|comfortable)\.json$/;
