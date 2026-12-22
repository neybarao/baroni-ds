// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Layout" page: how baroni-stack, baroni-grid and baroni-container map to Figma auto layout. Each example is
// an auto-layout frame whose gaps and padding are bound to space and layout/* variables. Figma has no layout components:
// designers use auto layout with these variables. Requires the synced variables. Re-running rebuilds the page.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

let page = figma.root.children.find((p) => p.name === 'Layout');
if (!page) { page = figma.createPage(); page.name = 'Layout'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const label = (chars, style = 'Regular', size = 14) => {
  const t = figma.createText();
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.fontSize = size;
  t.fills = [paint(V('color/text/primary', 'Theme'))];
  return t;
};
const box = (chars) => {
  const b = figma.createAutoLayout({ name: 'Box' });
  for (const s of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) b.setBoundVariable(s, V('space/sm', 'Semantic'));
  b.cornerRadius = 8;
  b.fills = [paint(V('color/brand/subtle', 'Theme'))];
  b.appendChild(label(chars));
  return b;
};
const card = (title, note, content) => {
  const c = figma.createAutoLayout('VERTICAL', { name: `Example: ${title}` });
  c.itemSpacing = 12;
  c.paddingLeft = c.paddingRight = c.paddingTop = c.paddingBottom = 24;
  c.cornerRadius = 16;
  c.fills = [paint(V('color/background/surface', 'Theme'))];
  c.appendChild(label(title, 'Medium', 18));
  c.appendChild(label(note, 'Regular', 12));
  c.appendChild(content);
  return c;
};

// Stack: vertical auto layout, gap = layout/stack/gap (space/md).
const stack = figma.createAutoLayout('VERTICAL', { name: 'baroni-stack' });
stack.setBoundVariable('itemSpacing', V('layout/stack/gap'));
stack.fills = [];
for (const t of ['One', 'Two', 'Three']) { const b = box(t); stack.appendChild(b); b.layoutSizingHorizontal = 'FILL'; }
stack.resize(240, stack.height);
stack.counterAxisSizingMode = 'FIXED';

// Row: horizontal auto layout, gap = space/xs, justify end.
const row = figma.createAutoLayout({ name: 'baroni-stack direction=horizontal' });
row.setBoundVariable('itemSpacing', V('space/xs', 'Semantic'));
row.fills = [];
row.primaryAxisAlignItems = 'MAX';
row.appendChild(box('Cancel'));
row.appendChild(box('Save'));
row.resize(320, row.height);
row.primaryAxisSizingMode = 'FIXED';

// Grid: wrapping auto layout, both gaps = layout/grid/gap, cells of equal width.
const grid = figma.createAutoLayout({ name: 'baroni-grid columns=3' });
grid.layoutWrap = 'WRAP';
grid.setBoundVariable('itemSpacing', V('layout/grid/gap'));
grid.setBoundVariable('counterAxisSpacing', V('layout/grid/gap'));
grid.fills = [];
grid.resize(528, 100);
grid.primaryAxisSizingMode = 'FIXED';
grid.counterAxisSizingMode = 'AUTO';
for (const t of ['1', '2', '3', '4', '5', '6']) { const b = box(t); grid.appendChild(b); b.resize(165.33, b.height); }

// Container: fixed max width = layout/container/max-width, inline padding = layout/container/padding-inline.
const outer = figma.createAutoLayout('VERTICAL', { name: 'Screen' });
outer.fills = [paint(V('color/background/surface-sunken', 'Theme'))];
outer.counterAxisAlignItems = 'CENTER';
outer.paddingTop = outer.paddingBottom = 16;
outer.resize(1200, 100);
outer.counterAxisSizingMode = 'FIXED';
const container = figma.createAutoLayout('VERTICAL', { name: 'baroni-container' });
container.setBoundVariable('width', V('layout/container/max-width'));
container.setBoundVariable('paddingLeft', V('layout/container/padding-inline'));
container.setBoundVariable('paddingRight', V('layout/container/padding-inline'));
container.fills = [];
container.counterAxisSizingMode = 'FIXED';
outer.appendChild(container);
const inner = box('Content, at most 64rem (1024px) wide, centered');
container.appendChild(inner);
inner.layoutSizingHorizontal = 'FILL';

const ex = [
  card('Stack', 'Auto layout, vertical. Gap bound to layout/stack/gap (space/md).', stack),
  card('Stack, horizontal', 'Auto layout, horizontal, aligned to the end. Gap bound to space/xs.', row),
  card('Grid', 'Auto layout with wrap. Both gaps bound to layout/grid/gap; cells share the width equally.', grid),
  card('Container', 'Width bound to layout/container/max-width, padding to layout/container/padding-inline, centered.', outer),
];
let y = 120;
for (const c of ex) { page.appendChild(c); c.x = 0; c.y = y; y += c.height + 48; }

const title = figma.createText();
title.name = 'Layout';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Layout';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, examples: ex.map((e) => e.id) };
