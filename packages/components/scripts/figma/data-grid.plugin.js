// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Data grid" page: a Data grid select cell set (State: Unchecked/Checked/Indeterminate × Header), a Data
// grid row set (State: Default/Hover/Selected/Focused) made of a select cell and Table cell instances, and an example
// grid with a header row and select all. Bound to data-grid/*, table/*, choice/* and focus-ring/* variables.
// Requires the Table page (Table header cell, Table cell sets) and synced variables. Re-running rebuilds the page.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const radius = (n, v) => { for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(r, V(v)); };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });

const tablePage = figma.root.children.find((p) => p.name === 'Table');
await tablePage.loadAsync();
const hset = tablePage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Table header cell');
const cset = tablePage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Table cell');
const pH = Object.keys(hset.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
const pC = Object.keys(cset.componentPropertyDefinitions).find((k) => k.startsWith('Text'));
const head = (sort, align) => hset.children.find((n) => n.name === `Sort=${sort}, Align=${align}`);
const cell = (align) => cset.children.find((n) => n.name === `Align=${align}`);

let page = figma.root.children.find((p) => p.name === 'Data grid');
if (!page) { page = figma.createPage(); page.name = 'Data grid'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const canvas = (set) => {
  set.fills = [paint(V('color/background/canvas', 'Theme'))];
  set.cornerRadius = 16;
};

// Select cells: a checkbox drawn with choice/* (sm), the 20-unit check path of the code scaled to 16.
const selects = [];
for (const header of [false, true]) for (const state of ['Unchecked', 'Checked', 'Indeterminate']) {
  const c = figma.createComponent();
  c.name = `State=${state}, Header=${header ? 'Yes' : 'No'}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('paddingLeft', V('data-grid/checkbox-gap'));
  c.setBoundVariable('paddingRight', V('data-grid/checkbox-gap'));
  c.setBoundVariable('paddingTop', V('table/cell/padding-block/md'));
  c.setBoundVariable('paddingBottom', V('table/cell/padding-block/md'));
  c.fills = header ? [paint(V('table/background/header'))] : [];
  c.strokes = [paint(V('table/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0;
  c.setBoundVariable('strokeBottomWeight', V('table/border-width'));
  const box = figma.createFrame();
  box.name = 'Checkbox';
  box.resize(16, 16);
  box.setBoundVariable('width', V('choice/size/sm'));
  box.setBoundVariable('height', V('choice/size/sm'));
  radius(box, 'choice/radius');
  const on = state !== 'Unchecked';
  box.fills = [paint(V(on ? 'choice/color/background-checked' : 'choice/color/background'))];
  box.strokes = [paint(V(on ? 'choice/color/border-checked' : 'choice/color/border'))];
  box.strokeAlign = 'INSIDE';
  box.setBoundVariable('strokeWeight', V('choice/border-width'));
  if (on) {
    const m = figma.createVector();
    m.name = 'Mark';
    m.vectorPaths = [{ windingRule: 'NONZERO', data: state === 'Checked' ? 'M 4 8.4 L 6.8 11.2 L 12 5.2' : 'M 4 8 L 12 8' }];
    m.strokes = [paint(V('choice/color/mark'))];
    m.strokeWeight = 2;
    m.strokeCap = 'ROUND';
    m.strokeJoin = 'ROUND';
    m.fills = [];
    box.appendChild(m);
  }
  c.appendChild(box);
  page.appendChild(c);
  selects.push(c);
}
const sset = figma.combineAsVariants(selects, page);
sset.name = 'Data grid select cell';
sset.description = 'Selection column of <baroni-data-grid selection="multiple">. The header cell selects all (Indeterminate when some rows are selected).';
sset.children.forEach((v, i) => { v.x = 32 + (i % 3) * 64; v.y = 32 + Math.floor(i / 3) * 64; });
sset.resize(32 + 3 * 64, 32 + 2 * 64);
canvas(sset);
sset.x = 0; sset.y = 120;

const sel = (state, header = false) => sset.children.find((n) => n.name === `State=${state}, Header=${header ? 'Yes' : 'No'}`);
const COLS = [['Invoice', 'Start', 'None', 120], ['Client', 'Start', 'Ascending', 150], ['Date', 'Start', 'None', 140], ['Amount', 'End', 'None', 120]];
const ROW = ['INV-1043', 'Globex', '2026-12-04', '$860.50'];

// Rows
const rows = [];
for (const state of ['Default', 'Hover', 'Selected', 'Focused']) {
  const r = figma.createComponent();
  r.name = `State=${state}`;
  r.layoutMode = 'HORIZONTAL';
  r.primaryAxisSizingMode = 'AUTO';
  r.counterAxisSizingMode = 'AUTO';
  r.clipsContent = false;
  r.fills = state === 'Selected' ? [paint(V('data-grid/background/selected'))] : state === 'Hover' ? [paint(V('table/background/hover'))] : [paint(V('table/background/default'))];
  const s = sel(state === 'Selected' ? 'Checked' : 'Unchecked').createInstance();
  s.name = 'Select';
  r.appendChild(s);
  s.layoutSizingVertical = 'FILL';
  COLS.forEach(([, align, , w], i) => {
    const c = cell(align).createInstance();
    c.name = `Cell ${i + 1}`;
    c.setProperties({ [pC]: ROW[i] });
    r.appendChild(c);
    c.resize(w, c.height);
    c.layoutSizingHorizontal = 'FIXED';
    if (state === 'Selected') c.findAll((n) => n.type === 'TEXT').forEach((t) => { t.fills = [paint(V('data-grid/text/selected'))]; });
  });
  if (state === 'Selected') {
    const bar = figma.createRectangle();
    bar.name = 'Selected bar';
    r.appendChild(bar);
    bar.layoutPositioning = 'ABSOLUTE';
    bar.x = 0; bar.y = 0; bar.resize(2, r.height);
    bar.setBoundVariable('width', V('data-grid/selected-indicator-width'));
    bar.constraints = { horizontal: 'MIN', vertical: 'STRETCH' };
    bar.fills = [paint(V('data-grid/border/selected'))];
  }
  if (state === 'Focused') {
    // Focus ring inside the focused cell (outline-offset = minus the ring width).
    const target = r.findOne((n) => n.name === 'Cell 2');
    const ring = figma.createRectangle();
    ring.name = 'Focus ring';
    r.appendChild(ring);
    ring.layoutPositioning = 'ABSOLUTE';
    ring.x = target.x; ring.y = 0; ring.resize(target.width, r.height);
    ring.fills = [];
    ring.strokes = [paint(V('focus-ring/color'))];
    ring.strokeAlign = 'INSIDE';
    ring.setBoundVariable('strokeWeight', V('focus-ring/width'));
  }
  page.appendChild(r);
  rows.push(r);
}
const rset = figma.combineAsVariants(rows, page);
rset.name = 'Data grid row';
rset.description = '<baroni-data-grid> body row. Spec: packages/components/src/organisms/baroni-data-grid/component.json. Docs: https://www.neybarao.com/baroni-ds/components/data-grid/. Selected rows are tinted and get a brand bar at the inline start; Focused shows the ring of the active cell (one tab stop, arrow keys).';
rset.layoutMode = 'VERTICAL';
rset.itemSpacing = 24;
rset.paddingLeft = rset.paddingRight = rset.paddingTop = rset.paddingBottom = 32;
rset.primaryAxisSizingMode = 'AUTO';
rset.counterAxisSizingMode = 'AUTO';
canvas(rset);
rset.x = sset.x + sset.width + 40; rset.y = 120;

// Example grid
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: multiple selection' });
ex.setBoundVariable('itemSpacing', V('table/caption-gap'));
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
canvas(ex);
page.appendChild(ex);
const cap = figma.createText();
cap.name = 'Caption';
cap.fontName = { family: 'Geist', style: 'SemiBold' };
cap.characters = 'Invoices';
cap.setBoundVariable('fontSize', V('table/caption-font-size'));
cap.setBoundVariable('lineHeight', V('table/caption-line-height'));
cap.fills = [paint(V('table/text/caption'))];
ex.appendChild(cap);
const frame = figma.createAutoLayout('VERTICAL', { name: 'Grid' });
frame.fills = [paint(V('table/background/default'))];
frame.strokes = [paint(V('table/border/default'))];
frame.strokeAlign = 'INSIDE';
frame.setBoundVariable('strokeWeight', V('table/border-width'));
radius(frame, 'table/radius');
frame.clipsContent = true;
ex.appendChild(frame);
const hr = figma.createAutoLayout('HORIZONTAL', { name: 'Header row' });
hr.fills = [];
frame.appendChild(hr);
const hs = sel('Indeterminate', true).createInstance();
hr.appendChild(hs);
hs.layoutSizingVertical = 'FILL';
for (const [label, align, sort, w] of COLS) {
  const i = head(sort, align).createInstance();
  i.setProperties({ [pH]: label });
  hr.appendChild(i);
  i.resize(w, i.height);
  i.layoutSizingHorizontal = 'FIXED';
}
const DATA = [
  ['INV-1042', 'Acme Corp', '2026-12-01', '$1,200.00', 'Default'],
  ['INV-1043', 'Globex', '2026-12-04', '$860.50', 'Selected'],
  ['INV-1046', 'Hooli', '', '$12,400.00', 'Focused'],
  ['INV-1044', 'Initech', '2026-11-18', '$3,150.00', 'Selected'],
  ['INV-1045', 'Umbrella', '2026-12-09', '$95.00', 'Default'],
];
for (const d of DATA) {
  const i = rset.children.find((n) => n.name === `State=${d[4]}`).createInstance();
  for (let k = 0; k < 4; k++) i.findOne((n) => n.name === `Cell ${k + 1}`).setProperties({ [pC]: d[k] || ' ' });
  frame.appendChild(i);
}
ex.x = 0; ex.y = Math.max(sset.y + sset.height, rset.y + rset.height) + 80;

const title = figma.createText();
title.name = 'Data grid';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Data grid';
title.fontSize = 40;
page.appendChild(title);
await ex.screenshot();
await rset.screenshot({ scale: 0.6 });
return { page: page.id, select: sset.id, row: rset.id, example: ex.id, variants: sset.children.length + rset.children.length };
