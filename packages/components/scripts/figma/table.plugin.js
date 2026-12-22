// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Table" page: a Table header cell set (Sort × Align), a Table cell set (Align), both bound to table/*
// variables, and a Table set (Size × Style) assembled from instances.
// Requires the Icon page (Glyph/line/arrow-up|arrow-down) and synced variables.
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
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (n) => glyphs.children.find((g) => g.name === `Glyph/line/${n}`);

let page = figma.root.children.find((p) => p.name === 'Table');
if (!page) { page = figma.createPage(); page.name = 'Table'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const text = (chars, color, { bold = false, size = 'table/font-size', lh = 'table/line-height', weight } = {}) => {
  const t = figma.createText();
  t.fontName = { family: 'Geist', style: bold ? 'SemiBold' : 'Regular' };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  if (weight) t.setBoundVariable('fontWeight', V(weight));
  t.fills = [paint(V(color))];
  return t;
};
const cellFrame = (c, align) => {
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.primaryAxisAlignItems = align === 'End' ? 'MAX' : 'MIN';
  c.resize(160, 40);
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('paddingLeft', V('table/cell/padding-inline'));
  c.setBoundVariable('paddingRight', V('table/cell/padding-inline'));
  c.setBoundVariable('paddingTop', V('table/cell/padding-block/md'));
  c.setBoundVariable('paddingBottom', V('table/cell/padding-block/md'));
  c.strokes = [paint(V('table/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0;
  c.setBoundVariable('strokeBottomWeight', V('table/border-width'));
};
const grid = (set, w) => {
  set.layoutMode = 'HORIZONTAL';
  set.layoutWrap = 'WRAP';
  set.itemSpacing = 24;
  set.counterAxisSpacing = 24;
  set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
  set.primaryAxisSizingMode = 'FIXED';
  set.counterAxisSizingMode = 'AUTO';
  set.resize(w, set.height);
  set.fills = [paint(V('color/background/canvas', 'Theme'))];
  set.cornerRadius = 16;
};

// Header cells
const hParts = new Map();
const heads = [];
for (const sort of ['None', 'Ascending', 'Descending']) for (const align of ['Start', 'End']) {
  const c = figma.createComponent();
  c.name = `Sort=${sort}, Align=${align}`;
  cellFrame(c, align);
  c.setBoundVariable('itemSpacing', V('table/sort-gap'));
  c.fills = [paint(V('table/background/header'))];
  const color = sort === 'None' ? 'table/text/header' : 'table/text/sorted';
  const label = text('Amount', color, { bold: true, weight: 'table/header-font-weight' });
  label.name = 'Label';
  const icon = sort === 'None' ? null : glyph(sort === 'Ascending' ? 'arrow-up' : 'arrow-down').createInstance();
  if (icon) { icon.name = 'Sort icon'; icon.rescale(16 / 24); tint(icon, V(color)); }
  if (icon && align === 'End') c.appendChild(icon);
  c.appendChild(label);
  if (icon && align === 'Start') c.appendChild(icon);
  page.appendChild(c);
  hParts.set(c.id, label);
  heads.push(c);
}
const hset = figma.combineAsVariants(heads, page);
hset.name = 'Table header cell';
hset.description = 'Column header of <baroni-table> (th scope=col). Sorted columns show the direction (aria-sort). Spec: packages/components/src/organisms/baroni-table/component.json.';
const pH = hset.addComponentProperty('Label', 'TEXT', 'Amount');
for (const c of hset.children) hParts.get(c.id).componentPropertyReferences = { characters: pH };
grid(hset, 440);
hset.x = 0; hset.y = 120;

// Body cells
const cParts = new Map();
const cells = ['Start', 'End'].map((align) => {
  const c = figma.createComponent();
  c.name = `Align=${align}`;
  cellFrame(c, align);
  c.fills = [];
  const t = text('Cell', 'table/text/default');
  t.name = 'Text';
  c.appendChild(t);
  page.appendChild(c);
  cParts.set(c.id, t);
  return c;
});
const cset = figma.combineAsVariants(cells, page);
cset.name = 'Table cell';
cset.description = 'Body cell of <baroni-table> (td, or th scope=row for the row header column). Align End for numbers.';
const pC = cset.addComponentProperty('Text', 'TEXT', 'Cell');
for (const c of cset.children) cParts.get(c.id).componentPropertyReferences = { characters: pC };
grid(cset, 440);
cset.x = 0; cset.y = hset.y + hset.height + 40;

// Tables
const head = (sort, align) => hset.children.find((n) => n.name === `Sort=${sort}, Align=${align}`);
const cell = (align) => cset.children.find((n) => n.name === `Align=${align}`);
const COLS = [
  ['Invoice', 'Start', 'None', 120],
  ['Client', 'Start', 'None', 150],
  ['Date', 'Start', 'Descending', 140],
  ['Amount', 'End', 'None', 120],
];
const ROWS = [
  ['INV-1045', 'Umbrella', '2026-12-09', '$95.00'],
  ['INV-1043', 'Globex', '2026-12-04', '$860.50'],
  ['INV-1042', 'Acme Corp', '2026-12-01', '$1,200.00'],
  ['INV-1044', 'Initech', '2026-11-18', '$3,150.00'],
];
const tables = [];
for (const style of ['Plain', 'Striped', 'Bordered']) for (const size of ['sm', 'md', 'lg']) {
  const t = figma.createComponent();
  t.name = `Size=${size}, Style=${style}`;
  t.layoutMode = 'VERTICAL';
  t.primaryAxisSizingMode = 'AUTO';
  t.counterAxisSizingMode = 'AUTO';
  t.setBoundVariable('itemSpacing', V('table/caption-gap'));
  t.fills = [];
  const cap = text('Invoices', 'table/text/caption', { bold: true, size: 'table/caption-font-size', lh: 'table/caption-line-height', weight: 'table/caption-font-weight' });
  cap.name = 'Caption';
  t.appendChild(cap);
  const frame = figma.createAutoLayout('VERTICAL', { name: 'Table' });
  frame.fills = [paint(V('table/background/default'))];
  frame.clipsContent = true;
  if (style === 'Bordered') {
    frame.strokes = [paint(V('table/border/default'))];
    frame.strokeAlign = 'INSIDE';
    frame.setBoundVariable('strokeWeight', V('table/border-width'));
    for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) frame.setBoundVariable(r, V('table/radius'));
  }
  t.appendChild(frame);
  const pad = `table/cell/padding-block/${size}`;
  const row = (name, fill) => {
    const r = figma.createAutoLayout('HORIZONTAL', { name });
    r.fills = fill ? [paint(V(fill))] : [];
    frame.appendChild(r);
    return r;
  };
  const place = (r, inst, w) => {
    r.appendChild(inst);
    inst.resize(w, inst.height);
    inst.layoutSizingHorizontal = 'FIXED';
    inst.setBoundVariable('paddingTop', V(pad));
    inst.setBoundVariable('paddingBottom', V(pad));
  };
  const hr = row('Header row');
  for (const [label, align, sort, w] of COLS) {
    const i = head(sort, align).createInstance();
    i.setProperties({ [pH]: label });
    place(hr, i, w);
  }
  ROWS.forEach((vals, ri) => {
    const r = row(`Row ${ri + 1}`, style === 'Striped' && ri % 2 === 1 ? 'table/background/striped' : null);
    vals.forEach((v, ci) => {
      const i = cell(COLS[ci][1]).createInstance();
      i.setProperties({ [pC]: v });
      place(r, i, COLS[ci][3]);
      if (style === 'Bordered' && ri === ROWS.length - 1) { i.setBoundVariable('strokeBottomWeight', null); i.strokeBottomWeight = 0; }
    });
  });
  page.appendChild(t);
  tables.push(t);
}
const tset = figma.combineAsVariants(tables, page);
tset.name = 'Table';
tset.description = '<baroni-table>. Spec: packages/components/src/organisms/baroni-table/component.json. Docs: https://www.neybarao.com/baroni-ds/components/table/. Size sets the cell padding (follows density). Detach to change columns.';
grid(tset, 1720);
tset.x = 520; tset.y = 120;

const title = figma.createText();
title.name = 'Table';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Table';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, header: hset.id, cell: cset.id, table: tset.id, n: tset.children.length };
