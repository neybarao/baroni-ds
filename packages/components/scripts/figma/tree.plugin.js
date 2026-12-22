// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Tree" page: the Tree item set (State = Default, Hover, Selected, Disabled × Expandable = None, Collapsed,
// Expanded) bound to the tree/* variables, with Label and Icon properties, and a Tree example where nesting levels are
// wrappers with tree/indent padding. Requires the Icon page and the synced variables. Re-running rebuilds the page.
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
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/document');

let page = figma.root.children.find((p) => p.name === 'Tree');
if (!page) { page = figma.createPage(); page.name = 'Tree'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const STATES = ['Default', 'Hover', 'Selected', 'Disabled'];
const EXPAND = ['None', 'Collapsed', 'Expanded'];
const parts = new Map();
const comps = [];
for (const expand of EXPAND) {
  for (const state of STATES) {
    const textVar = V(state === 'Selected' ? 'tree/text/selected' : state === 'Disabled' ? 'tree/text/disabled' : 'tree/text/default');
    const iconVar = V(state === 'Selected' ? 'tree/icon/selected' : state === 'Disabled' ? 'tree/text/disabled' : 'tree/icon/default');
    const c = figma.createComponent();
    c.name = `State=${state}, Expandable=${expand}`;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'FIXED';
    c.counterAxisAlignItems = 'CENTER';
    c.resize(240, 32);
    c.setBoundVariable('height', V('tree/row-height'));
    c.setBoundVariable('itemSpacing', V('tree/gap'));
    c.setBoundVariable('paddingLeft', V('tree/padding-inline'));
    c.setBoundVariable('paddingRight', V('tree/padding-inline'));
    for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('tree/radius'));
    c.fills = [paint(V(state === 'Selected' ? 'tree/background/selected' : state === 'Hover' ? 'tree/background/hover' : 'tree/background/default'))];
    // Chevron slot: always present so labels line up; empty for items without children.
    const toggle = figma.createFrame();
    toggle.name = 'Toggle';
    toggle.resize(16, 16);
    toggle.fills = [];
    toggle.setBoundVariable('width', V('tree/icon-size'));
    toggle.setBoundVariable('height', V('tree/icon-size'));
    if (expand !== 'None') {
      const ch = figma.createVector();
      ch.vectorPaths = [{ windingRule: 'NONE', data: expand === 'Expanded' ? 'M 4 6 L 8 10 L 12 6' : 'M 6 4 L 10 8 L 6 12' }];
      ch.strokes = [paint(iconVar)];
      ch.strokeWeight = 1.6;
      ch.strokeCap = 'ROUND';
      ch.strokeJoin = 'ROUND';
      ch.fills = [];
      toggle.appendChild(ch);
      ch.x = expand === 'Expanded' ? 4 : 6; ch.y = expand === 'Expanded' ? 6 : 4;
    }
    c.appendChild(toggle);
    const icon = glyph(expand === 'None' ? 'document' : 'folder').createInstance();
    icon.name = 'Icon';
    icon.rescale(16 / 24);
    tint(icon, iconVar);
    c.appendChild(icon);
    const t = figma.createText();
    t.name = 'Label';
    t.fontName = { family: 'Geist', style: state === 'Selected' ? 'Medium' : 'Regular' };
    t.characters = expand === 'None' ? 'index.ts' : 'components';
    t.setBoundVariable('fontSize', V('tree/font-size'));
    t.setBoundVariable('lineHeight', V('tree/line-height'));
    if (state === 'Selected') t.setBoundVariable('fontWeight', V('tree/selected-font-weight'));
    t.fills = [paint(textVar)];
    c.appendChild(t);
    t.layoutGrow = 1;
    page.appendChild(c);
    parts.set(c.id, { t, icon });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Tree item';
set.description = '<baroni-tree-item> inside <baroni-tree>. Spec: packages/components/src/atoms/baroni-tree-item/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tree/. Expandable = has children (Collapsed/Expanded) or not (None). Nest levels by tree/indent (see the example). Keyboard focus = focus ring on the row.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'components');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.t.componentPropertyReferences = { characters: pLabel };
  r.icon.componentPropertyReferences = { visible: pIcon };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 24;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.resize(1120, 200);
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Example tree: [level, state, expandable, label]
const variant = (state, expand) => set.children.find((n) => n.name === `State=${state}, Expandable=${expand}`);
const key = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
const ROWS = [
  [1, 'Default', 'Expanded', 'src'],
  [2, 'Default', 'Collapsed', 'components'],
  [2, 'Selected', 'None', 'index.ts'],
  [2, 'Disabled', 'None', 'legacy.ts'],
  [1, 'Default', 'Collapsed', 'docs'],
  [1, 'Default', 'None', 'README.md'],
];
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: tree' });
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 24;
ex.fills = [paint(V('color/background/surface', 'Theme'))];
ex.cornerRadius = 16;
for (const [level, state, expand, label] of ROWS) {
  const inst = variant(state, expand).createInstance();
  inst.setProperties({ [key(inst, 'Label')]: label });
  if (level === 1) { ex.appendChild(inst); continue; }
  const wrap = figma.createAutoLayout('VERTICAL', { name: `Level ${level}` });
  wrap.fills = [];
  wrap.setBoundVariable('paddingLeft', V('tree/indent'));
  wrap.appendChild(inst);
  inst.resize(240 - 16 * (level - 1), inst.height);
  ex.appendChild(wrap);
}
page.appendChild(ex);
ex.x = 0; ex.y = set.y + set.height + 48;

const title = figma.createText();
title.name = 'Tree';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Tree';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, example: ex.id };
