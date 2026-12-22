// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Pagination" page: a Pagination item set (Kind = Page, Previous, Next × State) bound to pagination/*
// variables, and a Pagination set (Type = Numbers, Compact) made of item instances.
// Requires the Icon page (Glyph/line/chevron-left|right) and synced variables.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const tint = (node, v) => { for (const n of node.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(v)]; if (n.fills.length) n.fills = [paint(v)]; } };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (n) => glyphs.children.find((g) => g.name === `Glyph/line/${n}`);

let page = figma.root.children.find((p) => p.name === 'Pagination');
if (!page) { page = figma.createPage(); page.name = 'Pagination'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const text = (chars, color) => {
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: 'Medium' };
  t.characters = chars;
  t.setBoundVariable('fontSize', V('pagination/font-size'));
  t.setBoundVariable('lineHeight', V('pagination/line-height'));
  t.setBoundVariable('fontWeight', V('pagination/font-weight'));
  t.fills = [paint(V(color))];
  return t;
};
const parts = new Map();
const comps = [];
const combos = [
  ['Page', 'Default'], ['Page', 'Hover'], ['Page', 'Current'],
  ['Previous', 'Default'], ['Previous', 'Hover'], ['Previous', 'Disabled'],
  ['Next', 'Default'], ['Next', 'Hover'], ['Next', 'Disabled'],
];
for (const [kind, state] of combos) {
  const c = figma.createComponent();
  c.name = `Kind=${kind}, State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisAlignItems = 'CENTER';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(36, 36);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('height', V('pagination/height'));
  c.setBoundVariable('minWidth', V('pagination/height'));
  c.setBoundVariable('paddingLeft', V('pagination/padding-inline'));
  c.setBoundVariable('paddingRight', V('pagination/padding-inline'));
  c.setBoundVariable('itemSpacing', V('pagination/icon-gap'));
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('pagination/radius'));
  c.fills = state === 'Hover' ? [paint(V('pagination/background/hover'))] : state === 'Current' ? [paint(V('pagination/background/current'))] : [];
  if (state === 'Current') {
    c.strokes = [paint(V('pagination/border/current'))];
    c.strokeAlign = 'INSIDE';
    c.setBoundVariable('strokeWeight', V('pagination/border-width'));
  }
  const color = state === 'Current' ? 'pagination/text/current' : state === 'Disabled' ? 'pagination/text/disabled' : 'pagination/text/default';
  const label = text(kind === 'Page' ? '4' : kind, color);
  const icon = kind === 'Page' ? null : glyph(kind === 'Previous' ? 'chevron-left' : 'chevron-right').createInstance();
  if (icon) { icon.rescale(20 / 24); tint(icon, V(color)); }
  if (kind === 'Previous') c.appendChild(icon);
  c.appendChild(label);
  if (kind === 'Next') c.appendChild(icon);
  label.textAlignHorizontal = 'CENTER';
  page.appendChild(c);
  parts.set(c.id, { label, kind });
  comps.push(c);
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Pagination item';
set.description = 'Item of <baroni-pagination>: page number, Previous or Next. Spec: packages/components/src/molecules/baroni-pagination/component.json. Height follows density.';
const pL = set.addComponentProperty('Label', 'TEXT', '4');
for (const c of set.children) { const r = parts.get(c.id); if (r.kind === 'Page') r.label.componentPropertyReferences = { characters: pL }; }
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.counterAxisAlignItems = 'CENTER';
set.itemSpacing = 24;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.resize(560, set.height);
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

const item = (kind, state) => set.children.find((n) => n.name === `Kind=${kind}, State=${state}`);
const bars = ['Numbers', 'Compact'].map((type) => {
  const c = figma.createComponent();
  c.name = `Type=${type}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('itemSpacing', V('pagination/gap'));
  c.fills = [];
  c.appendChild(item('Previous', 'Default').createInstance());
  if (type === 'Numbers') {
    for (const p of ['1', '…', '3', '4', '5', '…', '12']) {
      if (p === '…') {
        const t = text('…', 'pagination/text/ellipsis');
        t.name = 'Ellipsis';
        c.appendChild(t);
      } else {
        const i = item('Page', p === '4' ? 'Current' : 'Default').createInstance();
        i.setProperties({ [pL]: p });
        c.appendChild(i);
      }
    }
  } else {
    const t = figma.createText();
    t.name = 'Summary';
    t.fontName = { family: 'Geist', style: 'Regular' };
    t.characters = 'Page 4 of 12';
    t.setBoundVariable('fontSize', V('pagination/font-size'));
    t.setBoundVariable('lineHeight', V('pagination/line-height'));
    t.fills = [paint(V('pagination/text/summary'))];
    c.appendChild(t);
  }
  c.appendChild(item('Next', 'Default').createInstance());
  page.appendChild(c);
  return c;
});
const bset = figma.combineAsVariants(bars, page);
bset.name = 'Pagination';
bset.description = '<baroni-pagination>. Spec: packages/components/src/molecules/baroni-pagination/component.json. Docs: https://www.neybarao.com/baroni-ds/components/pagination/. Numbers: first, last, current ± 1 and gaps. Compact: narrow screens.';
bset.layoutMode = 'VERTICAL';
bset.itemSpacing = 24;
bset.paddingLeft = bset.paddingRight = bset.paddingTop = bset.paddingBottom = 32;
bset.primaryAxisSizingMode = 'AUTO';
bset.counterAxisSizingMode = 'AUTO';
bset.fills = [paint(V('color/background/canvas', 'Theme'))];
bset.cornerRadius = 16;
bset.x = 0; bset.y = set.y + set.height + 80;

const title = figma.createText();
title.name = 'Pagination';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Pagination';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, item: set.id, set: bset.id };
