// Builds the API reference of a component page from its component.json (the same spec agents read).
import { components, expandPattern, shortValue } from './data.js';
import { esc, code, section, table, codeBlock } from './html.js';

const desc = (v) => (typeof v === 'string' ? v : (v?.description ?? ''));
/** Renders `backticks` in spec descriptions as inline code. */
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

function typeOf(a) {
  if (a.enum) return a.enum.map((v) => code(`"${v}"`)).join(' <span class="muted">|</span> ');
  return code(a.type ?? 'string');
}

export function spec(tag) {
  const c = components[tag];
  if (!c) throw new Error(`No component.json for ${tag}`);
  return c;
}

/** Badge row under the page title: tag, level, status, import path. */
export function specMeta(tag) {
  const c = spec(tag);
  return `<div class="spec-meta">
  <span class="badge">${esc(`<${c.name}>`)}</span>
  <span class="badge">${esc(c.level)}</span>
  <span class="badge" data-tone="${c.status === 'stable' ? 'success' : 'brand'}">${esc(c.status)}</span>
</div>`;
}

/** Import snippet. */
export const importSnippet = (tag) => codeBlock(`import '${spec(tag).import}';`, 'js');

/** Attributes, slots, parts, CSS properties and events tables. */
export function apiTables(tag, { heading = true } = {}) {
  const c = spec(tag);
  const blocks = [];
  const title = (t) => (heading ? `<h3 id="${tag}-${t.toLowerCase().replace(/\s+/g, '-')}">${t}</h3>` : `<h3>${t}</h3>`);
  const attrs = Object.entries(c.attributes ?? {});
  if (attrs.length)
    blocks.push(
      title('Attributes') +
        table(
          ['Name', 'Type', 'Default', 'Description'],
          attrs.map(([name, a]) => [
            `${code(name)}${a.required ? ' <span class="badge" data-tone="warning">required</span>' : ''}`,
            typeOf(a),
            a.default !== undefined && a.default !== '' ? code(JSON.stringify(a.default).replace(/^"|"$/g, '')) : '<span class="muted">-</span>',
            md(desc(a)),
          ]),
          'api-table',
        ),
    );
  const simple = (key, label, nameFmt = (n) => code(n)) => {
    const entries = Object.entries(c[key] ?? {});
    if (entries.length) blocks.push(title(label) + table(['Name', 'Description'], entries.map(([n, v]) => [n === '' ? '<span class="muted">(default)</span>' : nameFmt(n), md(desc(v))]), 'api-table'));
  };
  simple('slots', 'Slots');
  simple('cssProperties', 'CSS custom properties');
  simple('parts', 'CSS parts', (n) => code(`::part(${n})`));
  simple('events', 'Events');
  return blocks.join('\n');
}

/** Table of every design token the component uses, expanded from the patterns in component.json. */
export function tokenTable(tag) {
  const c = spec(tag);
  const seen = new Set();
  const rows = [];
  for (const pattern of c.tokens ?? []) {
    for (const t of expandPattern(pattern)) {
      if (seen.has(t.name)) continue;
      seen.add(t.name);
      let value;
      if (t.modes) {
        value = Object.entries(t.modes)
          .map(([mode, m]) => `<span class="mode-value"><span class="muted">${mode}</span> ${esc(shortValue(m))}</span>`)
          .join('');
      } else value = esc(shortValue({ source: t.source, value: t.value }));
      const swatch = t.type === 'color' ? `<span class="swatch" style="background:var(${t.cssVar})"></span>` : '';
      rows.push([`${swatch}${code(t.cssVar)}`, `<span class="tier" data-tier="${t.tier}">${t.tier}</span>`, value]);
    }
  }
  if (!rows.length) return '';
  return `<p>Change these tokens to restyle every <code>&lt;${tag}&gt;</code> at once (tokens first, then slots, then CSS parts). Values marked with a mode change with the theme or density.</p>
<details class="disclosure"><summary>Show all ${rows.length} tokens</summary>
${table(['CSS variable', 'Tier', 'Value'], rows, 'token-table')}
</details>`;
}

/** Accessibility notes from the spec. */
export const a11yList = (tag) => `<ul class="checklist">${(spec(tag).accessibility ?? []).map((a) => `<li>${md(a)}</li>`).join('')}</ul>`;

/** Figma mapping from the spec. */
export function figmaInfo(tag) {
  const f = spec(tag).figma;
  if (!f) return '';
  const props = Object.entries(f.properties ?? {});
  return `<p>Figma component <strong>${esc(f.component)}</strong> on the <strong>${esc(f.page)}</strong> page of the <a href="https://www.figma.com/design/kVUJuRmBMUv9cCo6FH87Eo/Baroni-DS">Baroni DS file</a>. Its variables come from the same tokens, so theme and density modes match the code.</p>
${props.length ? table(['Figma property', 'Values'], props.map(([k, v]) => [esc(k), esc(v)])) : ''}`;
}

/** Standard trailing sections of a component page. */
export function referenceSections(tags) {
  const list = Array.isArray(tags) ? tags : [tags];
  const api = list.map((t) => (list.length > 1 ? `<h3 class="api-heading">${esc(`<${t}>`)}</h3>` : '') + apiTables(t)).join('\n');
  return [
    section('API reference', api, 'Generated from <code>component.json</code>, the same spec that AI agents read.'),
    section('Accessibility', list.map((t) => (list.length > 1 ? `<h3>${esc(`<${t}>`)}</h3>` : '') + a11yList(t)).join('')),
    section('Design tokens', list.map((t) => (list.length > 1 ? `<h3>${esc(`<${t}>`)}</h3>` : '') + tokenTable(t)).join('')),
    section('Figma', list.map((t) => figmaInfo(t)).join('')),
  ].join('\n');
}
