// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Side navigation" page: the Side nav item set (State = Default, Hover, Current) bound to the side-nav/*
// variables, with Label, Icon and Badge properties; the Side nav group set (Kind = Label, Collapsed, Expanded); and an
// example side navigation built from instances. Requires the Icon page and the synced variables. Re-running rebuilds the page.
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

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/document');

let page = figma.root.children.find((p) => p.name === 'Side navigation');
if (!page) { page = figma.createPage(); page.name = 'Side navigation'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const row = (c) => {
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'FIXED';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(240, 40);
  c.setBoundVariable('height', V('side-nav/item-height'));
  c.setBoundVariable('itemSpacing', V('side-nav/gap'));
  c.setBoundVariable('paddingLeft', V('side-nav/padding-inline'));
  c.setBoundVariable('paddingRight', V('side-nav/padding-inline'));
  radius(c, V('side-nav/radius'));
};
const label = (chars, textVar, medium) => {
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: medium ? 'Medium' : 'Regular' };
  t.characters = chars;
  t.setBoundVariable('fontSize', V('side-nav/font-size'));
  t.setBoundVariable('lineHeight', V('side-nav/line-height'));
  if (medium) t.setBoundVariable('fontWeight', V('side-nav/current-font-weight'));
  t.fills = [paint(textVar)];
  return t;
};
const icon = (name, v) => {
  const i = glyph(name).createInstance();
  i.name = 'Icon';
  i.rescale(20 / 24);
  tint(i, v);
  return i;
};

// Side nav item
const STATES = ['Default', 'Hover', 'Current'];
const parts = new Map();
const comps = [];
for (const state of STATES) {
  const cur = state === 'Current';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  row(c);
  c.fills = [paint(V(cur ? 'side-nav/background/current' : state === 'Hover' ? 'side-nav/background/hover' : 'side-nav/background/default'))];
  if (cur) {
    // The current-page bar on the inline-start edge.
    const bar = figma.createRectangle();
    bar.name = 'Indicator';
    bar.resize(2, 24);
    bar.fills = [paint(V('side-nav/indicator/current'))];
    c.appendChild(bar);
    bar.layoutPositioning = 'ABSOLUTE';
    bar.setBoundVariable('width', V('side-nav/indicator-width'));
    bar.x = 0; bar.y = 8;
    bar.constraints = { horizontal: 'MIN', vertical: 'STRETCH' };
  }
  const ic = icon('home', V(cur ? 'side-nav/icon/current' : 'side-nav/icon/default'));
  c.appendChild(ic);
  const t = label('Home', V(cur ? 'side-nav/text/current' : state === 'Hover' ? 'side-nav/text/hover' : 'side-nav/text/default'), cur);
  c.appendChild(t);
  t.layoutGrow = 1;
  const badge = figma.createAutoLayout({ name: 'Badge' });
  badge.paddingLeft = badge.paddingRight = 6;
  badge.cornerRadius = 999;
  badge.fills = [paint(V('badge/neutral/background/subtle'))];
  const bt = figma.createText();
  bt.fontName = { family: 'Geist', style: 'Medium' };
  bt.characters = '12';
  bt.setBoundVariable('fontSize', V('badge/font-size/sm'));
  bt.setBoundVariable('lineHeight', V('badge/line-height/sm'));
  bt.fills = [paint(V('badge/neutral/text/subtle'))];
  badge.appendChild(bt);
  c.appendChild(badge);
  page.appendChild(c);
  parts.set(c.id, { t, ic, badge });
  comps.push(c);
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Side nav item';
set.description = '<baroni-side-nav-item> inside <baroni-side-nav>. Spec: packages/components/src/atoms/baroni-side-nav-item/component.json. Docs: https://www.neybarao.com/baroni-ds/components/side-nav/. Current = the page the person is on (aria-current=page): tinted background, brand text, heavier weight and a bar. Keyboard focus = focus ring on the row.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Home');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', true);
const pBadge = set.addComponentProperty('Badge', 'BOOLEAN', false);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.t.componentPropertyReferences = { characters: pLabel };
  r.ic.componentPropertyReferences = { visible: pIcon };
  r.badge.componentPropertyReferences = { visible: pBadge };
}
const layoutSet = (s, y) => {
  s.layoutMode = 'HORIZONTAL';
  s.itemSpacing = 24;
  s.paddingLeft = s.paddingRight = s.paddingTop = s.paddingBottom = 32;
  s.primaryAxisSizingMode = 'AUTO';
  s.counterAxisSizingMode = 'AUTO';
  s.fills = [paint(V('color/background/canvas', 'Theme'))];
  s.cornerRadius = 16;
  s.x = 0; s.y = y;
};
layoutSet(set, 120);

// Side nav group header
const KINDS = ['Label', 'Collapsed', 'Expanded'];
const gparts = new Map();
const gcomps = [];
for (const kind of KINDS) {
  const c = figma.createComponent();
  c.name = `Kind=${kind}`;
  let t;
  if (kind === 'Label') {
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.resize(240, 24);
    c.setBoundVariable('paddingLeft', V('side-nav/padding-inline'));
    c.setBoundVariable('paddingRight', V('side-nav/padding-inline'));
    c.setBoundVariable('paddingTop', V('side-nav/gap'));
    c.setBoundVariable('paddingBottom', V('side-nav/item-gap'));
    c.fills = [];
    t = figma.createText();
    t.name = 'Label';
    t.fontName = { family: 'Geist', style: 'Medium' };
    t.characters = 'Settings';
    t.setBoundVariable('fontSize', V('side-nav/group-font-size'));
    t.setBoundVariable('lineHeight', V('side-nav/group-line-height'));
    t.setBoundVariable('fontWeight', V('side-nav/group-font-weight'));
    t.fills = [paint(V('side-nav/text/group'))];
    c.appendChild(t);
    t.layoutGrow = 1;
  } else {
    row(c);
    c.fills = [paint(V('side-nav/background/default'))];
    c.appendChild(icon('folder', V('side-nav/icon/default')));
    t = label('Projects', V('side-nav/text/default'), false);
    c.appendChild(t);
    t.layoutGrow = 1;
    const ch = figma.createFrame();
    ch.name = 'Chevron';
    ch.resize(20, 20);
    ch.fills = [];
    ch.setBoundVariable('width', V('side-nav/icon-size'));
    ch.setBoundVariable('height', V('side-nav/icon-size'));
    const v = figma.createVector();
    v.vectorPaths = [{ windingRule: 'NONE', data: kind === 'Expanded' ? 'M 5 12.5 L 10 7.5 L 15 12.5' : 'M 5 7.5 L 10 12.5 L 15 7.5' }];
    v.strokes = [paint(V('side-nav/icon/default'))];
    v.strokeWeight = 1.8;
    v.strokeCap = 'ROUND';
    v.strokeJoin = 'ROUND';
    v.fills = [];
    ch.appendChild(v);
    v.x = 5; v.y = 7.5;
    c.appendChild(ch);
  }
  page.appendChild(c);
  gparts.set(c.id, t);
  gcomps.push(c);
}
const gset = figma.combineAsVariants(gcomps, page);
gset.name = 'Side nav group';
gset.description = '<baroni-side-nav-group>. Spec: packages/components/src/molecules/baroni-side-nav-group/component.json. Label = heading over its links; Collapsed/Expanded = collapsible group (a disclosure button with aria-expanded). Links inside a collapsible group line up with the label text.';
const gLabel = gset.addComponentProperty('Label', 'TEXT', 'Projects');
for (const c of gset.children) gparts.get(c.id).componentPropertyReferences = { characters: gLabel };
layoutSet(gset, set.y + set.height + 48);

// Example side navigation
const item = (state) => set.children.find((n) => n.name === `State=${state}`);
const group = (kind) => gset.children.find((n) => n.name === `Kind=${kind}`);
const key = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: side navigation' });
ex.resize(256, 100);
ex.primaryAxisSizingMode = 'AUTO';
ex.counterAxisSizingMode = 'FIXED';
ex.setBoundVariable('paddingLeft', V('side-nav/padding'));
ex.setBoundVariable('paddingRight', V('side-nav/padding'));
ex.setBoundVariable('paddingTop', V('side-nav/padding'));
ex.setBoundVariable('paddingBottom', V('side-nav/padding'));
ex.setBoundVariable('itemSpacing', V('side-nav/item-gap'));
ex.fills = [paint(V('color/background/surface', 'Theme'))];
ex.strokes = [paint(V('color/border/subtle', 'Theme'))];
ex.cornerRadius = 12;
const add = (inst, props) => {
  const set_ = {};
  for (const [k, v] of Object.entries(props)) set_[key(inst, k)] = v;
  inst.setProperties(set_);
  ex.appendChild(inst);
  inst.layoutSizingHorizontal = 'FILL';
  return inst;
};
const swapIcon = (inst, name, current = false) => { const i = inst.findOne((n) => n.name === 'Icon' && n.type === 'INSTANCE'); if (i) { i.swapComponent(glyph(name)); tint(i, V(current ? 'side-nav/icon/current' : 'side-nav/icon/default')); } };
add(item('Default').createInstance(), { Label: 'Home' });
const inbox = add(item('Current').createInstance(), { Label: 'Inbox', Badge: true });
swapIcon(inbox, 'inbox', true);
const cal = add(item('Default').createInstance(), { Label: 'Calendar' });
swapIcon(cal, 'calendar');
const proj = add(group('Expanded').createInstance(), { Label: 'Projects' });
proj.name = 'Group: Projects';
for (const name of ['Baroni', 'Website']) {
  const wrap = figma.createAutoLayout('VERTICAL', { name: 'Indented link' });
  wrap.fills = [];
  wrap.paddingLeft = 28; // side-nav/icon-size + side-nav/gap, so links line up with the group label text
  ex.appendChild(wrap);
  wrap.layoutSizingHorizontal = 'FILL';
  const inst = item('Default').createInstance();
  inst.setProperties({ [key(inst, 'Label')]: name, [key(inst, 'Icon')]: false });
  wrap.appendChild(inst);
  inst.layoutSizingHorizontal = 'FILL';
}
add(group('Label').createInstance(), { Label: 'Settings' });
const prof = add(item('Default').createInstance(), { Label: 'Profile' });
swapIcon(prof, 'profile');
const sec = add(item('Default').createInstance(), { Label: 'Security' });
swapIcon(sec, 'lock');
page.appendChild(ex);
ex.x = 0; ex.y = gset.y + gset.height + 48;

const title = figma.createText();
title.name = 'Side navigation';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Side navigation';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, groupSet: gset.id, example: ex.id };
