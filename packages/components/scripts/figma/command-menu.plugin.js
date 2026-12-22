// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Command menu" page: the Command item set (State = Default, Active, Disabled) bound to the command-menu/*
// variables, with Label, Icon and Shortcut properties, and an example command menu (modal frame with the search row,
// group labels and Command item instances). Requires the Icon page and the synced variables. Re-running rebuilds the page.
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
const radius = (node, v) => { for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) node.setBoundVariable(r, v); };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
let MONO = 'Geist Mono';
try { await figma.loadFontAsync({ family: MONO, style: 'Regular' }); } catch { MONO = 'Geist'; }

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/document');
const icon = (name, v) => { const i = glyph(name).createInstance(); i.name = 'Icon'; i.rescale(20 / 24); tint(i, v); return i; };

let page = figma.root.children.find((p) => p.name === 'Command menu');
if (!page) { page = figma.createPage(); page.name = 'Command menu'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const text = (chars, size, lh, fill, style = 'Regular', family = 'Geist') => {
  const t = figma.createText();
  t.fontName = { family, style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(V(fill))];
  return t;
};

const STATES = ['Default', 'Active', 'Disabled'];
const parts = new Map();
const comps = [];
for (const state of STATES) {
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'FIXED';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(480, 40);
  c.setBoundVariable('height', V('command-menu/item-height'));
  c.setBoundVariable('itemSpacing', V('command-menu/item-gap'));
  c.setBoundVariable('paddingLeft', V('command-menu/item-padding-inline'));
  c.setBoundVariable('paddingRight', V('command-menu/item-padding-inline'));
  radius(c, V('command-menu/item-radius'));
  c.fills = [paint(V(state === 'Active' ? 'command-menu/background/active' : 'command-menu/background/default'))];
  const textVar = state === 'Disabled' ? 'command-menu/text/disabled' : state === 'Active' ? 'command-menu/text/active' : 'command-menu/text/default';
  const ic = icon('settings', V(state === 'Disabled' ? 'command-menu/text/disabled' : 'command-menu/icon/default'));
  c.appendChild(ic);
  const t = text('Open settings', 'command-menu/font-size', 'command-menu/line-height', textVar);
  t.name = 'Label';
  c.appendChild(t);
  t.layoutGrow = 1;
  const k = text('⌘ ,', 'command-menu/shortcut-font-size', 'command-menu/line-height', 'command-menu/text/shortcut', 'Regular', MONO);
  k.name = 'Shortcut';
  c.appendChild(k);
  page.appendChild(c);
  parts.set(c.id, { t, ic, k });
  comps.push(c);
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Command item';
set.description = '<baroni-command-item> inside <baroni-command-menu>. Spec: packages/components/src/atoms/baroni-command-item/component.json. Docs: https://www.neybarao.com/baroni-ds/components/command-menu/. Active = the item under the keyboard or the pointer (aria-selected). The shortcut is shown only.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Open settings');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', true);
const pKey = set.addComponentProperty('Shortcut', 'BOOLEAN', true);
const pKeyText = set.addComponentProperty('Shortcut text', 'TEXT', '⌘ ,');
for (const c of set.children) {
  const r = parts.get(c.id);
  r.t.componentPropertyReferences = { characters: pLabel };
  r.ic.componentPropertyReferences = { visible: pIcon };
  r.k.componentPropertyReferences = { visible: pKey, characters: pKeyText };
}
set.layoutMode = 'VERTICAL';
set.itemSpacing = 16;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Example: the open command menu.
const variant = (s) => set.children.find((n) => n.name === `State=${s}`);
const key = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: command menu' });
ex.resize(560, 100);
ex.primaryAxisSizingMode = 'AUTO';
ex.counterAxisSizingMode = 'FIXED';
ex.fills = [paint(V('modal/background/default'))];
ex.strokes = [paint(V('modal/border/default'))];
ex.setBoundVariable('strokeWeight', V('modal/border-width'));
radius(ex, V('modal/radius'));
ex.clipsContent = true;
ex.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.16 }, offset: { x: 0, y: 16 }, radius: 40, spread: 0, visible: true, blendMode: 'NORMAL' }];
const search = figma.createAutoLayout({ name: 'Search' });
ex.appendChild(search);
search.layoutSizingHorizontal = 'FILL';
search.counterAxisAlignItems = 'CENTER';
search.primaryAxisSizingMode = 'FIXED';
search.counterAxisSizingMode = 'FIXED';
search.setBoundVariable('height', V('command-menu/input-height'));
search.setBoundVariable('paddingLeft', V('command-menu/input-padding-inline'));
search.setBoundVariable('paddingRight', V('command-menu/input-padding-inline'));
search.setBoundVariable('itemSpacing', V('command-menu/item-gap'));
search.fills = [];
search.strokes = [paint(V('command-menu/border/default'))];
search.strokeTopWeight = 0; search.strokeLeftWeight = 0; search.strokeRightWeight = 0;
search.setBoundVariable('strokeBottomWeight', V('command-menu/border-width'));
search.appendChild(icon('search', V('command-menu/icon/default')));
const ph = text('Type a command or search…', 'command-menu/input-font-size', 'command-menu/input-line-height', 'command-menu/text/placeholder');
ph.name = 'Placeholder';
search.appendChild(ph);
const list = figma.createAutoLayout('VERTICAL', { name: 'List' });
ex.appendChild(list);
list.layoutSizingHorizontal = 'FILL';
list.fills = [];
for (const s of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) list.setBoundVariable(s, V('command-menu/list-padding'));
const groupLabel = (chars) => {
  const g = figma.createAutoLayout({ name: `Group: ${chars}` });
  g.fills = [];
  g.setBoundVariable('paddingTop', V('command-menu/group-padding-block'));
  g.setBoundVariable('paddingBottom', V('command-menu/list-padding'));
  g.setBoundVariable('paddingLeft', V('command-menu/item-padding-inline'));
  const t = text(chars, 'command-menu/group-font-size', 'command-menu/group-line-height', 'command-menu/text/group', 'Medium');
  t.setBoundVariable('fontWeight', V('command-menu/group-font-weight'));
  g.appendChild(t);
  list.appendChild(g);
};
const row = (state, label, iconName, shortcut) => {
  const inst = variant(state).createInstance();
  const props = { [key(inst, 'Label')]: label, [key(inst, 'Shortcut#')]: Boolean(shortcut) };
  if (shortcut) props[key(inst, 'Shortcut text')] = shortcut;
  inst.setProperties(props);
  const i = inst.findOne((n) => n.name === 'Icon' && n.type === 'INSTANCE');
  if (i) { i.swapComponent(glyph(iconName)); tint(i, V(state === 'Disabled' ? 'command-menu/text/disabled' : 'command-menu/icon/default')); }
  list.appendChild(inst);
  inst.layoutSizingHorizontal = 'FILL';
};
groupLabel('Navigation');
row('Active', 'Go to home', 'home', 'G H');
row('Default', 'Go to inbox', 'inbox', 'G I');
row('Default', 'Go to calendar', 'calendar', '');
groupLabel('Actions');
row('Default', 'New project', 'add', '');
row('Disabled', 'Archive project', 'archive', '');
groupLabel('Settings');
row('Default', 'Open settings', 'settings', '⌘ ,');
page.appendChild(ex);
ex.x = 0; ex.y = set.y + set.height + 48;

const title = figma.createText();
title.name = 'Command menu';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Command menu';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, example: ex.id };
