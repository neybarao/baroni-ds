// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Context menu" page: an example region with the menu opened at the pointer. The menu is an instance of the
// "Dropdown menu" component (Dropdown menu page): a context menu uses the same panel and Menu item set.
// Requires the Dropdown menu page and the synced variables. Re-running rebuilds the page.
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

const menuPage = figma.root.children.find((p) => p.name === 'Dropdown menu');
await menuPage.loadAsync();
const menu = menuPage.findOne((n) => n.type === 'COMPONENT' && n.name === 'Dropdown menu');
if (!menu) throw new Error('missing Dropdown menu component (run dropdown-menu.plugin.js first)');

let page = figma.root.children.find((p) => p.name === 'Context menu');
if (!page) { page = figma.createPage(); page.name = 'Context menu'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const ex = figma.createFrame();
ex.name = 'Example: context menu';
ex.resize(560, 360);
ex.cornerRadius = 16;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.clipsContent = false;

const region = figma.createFrame();
region.name = 'Region (trigger slot)';
region.resize(480, 280);
region.x = 40; region.y = 40;
region.cornerRadius = 12;
region.fills = [paint(V('color/background/surface', 'Theme'))];
region.strokes = [paint(V('color/border/default', 'Theme'))];
region.dashPattern = [6, 4];
ex.appendChild(region);
const t = figma.createText();
t.fontName = { family: 'Geist', style: 'Regular' };
t.characters = 'report.pdf (right-click)';
t.fontSize = 14;
t.fills = [paint(V('color/text/secondary', 'Theme'))];
region.appendChild(t);
t.x = 20; t.y = 20;

// Pointer at (x, y); the menu's top-left corner sits on it.
const x = 160, y = 96;
const cursor = figma.createVector();
cursor.name = 'Pointer';
cursor.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 0 16 L 4.5 12 L 7.5 18.5 L 10 17.5 L 7 11 L 12.5 11 Z' }];
cursor.fills = [paint(V('color/text/primary', 'Theme'))];
cursor.strokes = [paint(V('color/background/surface', 'Theme'))];
cursor.strokeWeight = 1;
const inst = menu.createInstance();
inst.name = 'Context menu (Dropdown menu panel)';
ex.appendChild(inst);
inst.x = x; inst.y = y;
ex.appendChild(cursor);
cursor.x = x - 2; cursor.y = y - 2;

page.appendChild(ex);
ex.x = 0; ex.y = 120;

const note = figma.createText();
note.name = 'Note';
note.fontName = { family: 'Geist', style: 'Regular' };
note.characters = '<baroni-context-menu>: right-click, the Menu key or Shift+F10 on the region opens the menu at the pointer (or under the focused element). Same panel, items and keyboard as the dropdown menu.';
note.fontSize = 14;
note.fills = [paint(V('color/text/secondary', 'Theme'))];
page.appendChild(note);
note.x = 0; note.y = ex.y + ex.height + 24;
note.textAutoResize = 'HEIGHT';
note.resize(560, note.height);

const title = figma.createText();
title.name = 'Context menu';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Context menu';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, example: ex.id };
