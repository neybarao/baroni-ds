// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "App header" page: the Header link set (State = Default, Hover, Current) bound to the app-header/link/*
// variables, the App header set (Size = Desktop, Mobile) built from Header link instances, bound to app-header/*.
// Requires the Icon page and the synced variables. Re-running rebuilds the page.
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
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/document');

let page = figma.root.children.find((p) => p.name === 'App header');
if (!page) { page = figma.createPage(); page.name = 'App header'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Header link
const STATES = ['Default', 'Hover', 'Current'];
const texts = new Map();
const comps = [];
for (const state of STATES) {
  const cur = state === 'Current';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(80, 32);
  c.setBoundVariable('height', V('app-header/link/height'));
  c.setBoundVariable('paddingLeft', V('app-header/link/padding-inline'));
  c.setBoundVariable('paddingRight', V('app-header/link/padding-inline'));
  radius(c, V('app-header/link/radius'));
  const key = cur ? 'current' : state === 'Hover' ? 'hover' : 'default';
  c.fills = [paint(V(`app-header/link/background/${key}`))];
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: cur ? 'Medium' : 'Regular' };
  t.characters = 'Projects';
  t.setBoundVariable('fontSize', V('app-header/link/font-size'));
  t.setBoundVariable('lineHeight', V('app-header/link/line-height'));
  if (cur) t.setBoundVariable('fontWeight', V('app-header/link/current-font-weight'));
  t.fills = [paint(V(`app-header/link/text/${key}`))];
  c.appendChild(t);
  if (cur) {
    // The current-page bar under the link.
    const bar = figma.createRectangle();
    bar.name = 'Indicator';
    bar.fills = [paint(V('app-header/link/indicator/current'))];
    c.appendChild(bar);
    bar.layoutPositioning = 'ABSOLUTE';
    bar.resize(c.width, 2);
    bar.setBoundVariable('height', V('app-header/link/indicator-width'));
    bar.x = 0; bar.y = c.height - 2;
    bar.constraints = { horizontal: 'STRETCH', vertical: 'MAX' };
  }
  page.appendChild(c);
  texts.set(c.id, t);
  comps.push(c);
}
const linkSet = figma.combineAsVariants(comps, page);
linkSet.name = 'Header link';
linkSet.description = 'A link in <baroni-app-header> (a plain <a> in the default slot). Current = aria-current="page": heavier weight and a bar under it.';
const pLabel = linkSet.addComponentProperty('Label', 'TEXT', 'Projects');
for (const c of linkSet.children) texts.get(c.id).componentPropertyReferences = { characters: pLabel };
linkSet.layoutMode = 'HORIZONTAL';
linkSet.itemSpacing = 24;
linkSet.paddingLeft = linkSet.paddingRight = linkSet.paddingTop = linkSet.paddingBottom = 32;
linkSet.primaryAxisSizingMode = 'AUTO';
linkSet.counterAxisSizingMode = 'AUTO';
linkSet.fills = [paint(V('color/background/canvas', 'Theme'))];
linkSet.cornerRadius = 16;
linkSet.x = 0; linkSet.y = 120;

// App header
const link = (state, label) => {
  const i = linkSet.children.find((n) => n.name === `State=${state}`).createInstance();
  i.setProperties({ [Object.keys(i.componentProperties).find((k) => k.startsWith('Label'))]: label });
  return i;
};
const iconButton = (name) => {
  const b = figma.createAutoLayout({ name: `Button: ${name}` });
  b.primaryAxisAlignItems = 'CENTER';
  b.counterAxisAlignItems = 'CENTER';
  b.primaryAxisSizingMode = 'FIXED';
  b.counterAxisSizingMode = 'FIXED';
  b.resize(40, 40);
  b.setBoundVariable('width', V('button/height/md'));
  b.setBoundVariable('height', V('button/height/md'));
  b.cornerRadius = 8;
  b.fills = [paint(V('button/ghost/background/default'))];
  const i = glyph(name).createInstance();
  i.rescale(20 / 24);
  tint(i, V('button/ghost/text/default'));
  b.appendChild(i);
  return b;
};
const avatar = () => {
  const a = figma.createAutoLayout({ name: 'Avatar' });
  a.primaryAxisAlignItems = 'CENTER';
  a.counterAxisAlignItems = 'CENTER';
  a.primaryAxisSizingMode = 'FIXED';
  a.counterAxisSizingMode = 'FIXED';
  a.resize(32, 32);
  a.cornerRadius = 999;
  a.fills = [paint(V('avatar/background/default'))];
  const t = figma.createText();
  t.fontName = { family: 'Geist', style: 'SemiBold' };
  t.characters = 'AS';
  t.fontSize = 12;
  t.fills = [paint(V('avatar/text/default'))];
  a.appendChild(t);
  return a;
};
const headers = [];
for (const size of ['Desktop', 'Mobile']) {
  const c = figma.createComponent();
  c.name = `Size=${size}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(size === 'Desktop' ? 1200 : 360, 64);
  c.setBoundVariable('itemSpacing', V('app-header/gap'));
  c.setBoundVariable('paddingLeft', V('app-header/padding-inline'));
  c.setBoundVariable('paddingRight', V('app-header/padding-inline'));
  c.setBoundVariable('paddingTop', V('app-header/padding-block'));
  c.setBoundVariable('paddingBottom', V('app-header/padding-block'));
  c.setBoundVariable('minHeight', V('app-header/row-height'));
  c.fills = [paint(V('app-header/background/default'))];
  c.strokes = [paint(V('app-header/border/default'))];
  c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0;
  c.setBoundVariable('strokeBottomWeight', V('app-header/border-width'));
  if (size === 'Mobile') c.appendChild(iconButton('menu'));
  const brand = figma.createText();
  brand.name = 'Brand';
  brand.fontName = { family: 'Geist', style: 'SemiBold' };
  brand.characters = 'Acme';
  brand.fontSize = 16;
  brand.fills = [paint(V('color/text/primary', 'Theme'))];
  c.appendChild(brand);
  if (size === 'Desktop') {
    const nav = figma.createAutoLayout({ name: 'Nav' });
    nav.fills = [];
    nav.setBoundVariable('itemSpacing', V('app-header/link/gap'));
    nav.appendChild(link('Current', 'Overview'));
    for (const l of ['Projects', 'Reports', 'Settings']) nav.appendChild(link('Default', l));
    c.appendChild(nav);
  }
  const spacer = figma.createFrame();
  spacer.name = 'Spacer';
  spacer.fills = [];
  spacer.resize(1, 1);
  c.appendChild(spacer);
  spacer.layoutSizingHorizontal = 'FILL';
  const actions = figma.createAutoLayout({ name: 'Actions' });
  actions.fills = [];
  actions.itemSpacing = 8;
  actions.counterAxisAlignItems = 'CENTER';
  actions.appendChild(iconButton('search'));
  actions.appendChild(avatar());
  c.appendChild(actions);
  page.appendChild(c);
  headers.push(c);
}
const set = figma.combineAsVariants(headers, page);
set.name = 'App header';
set.description = '<baroni-app-header>. Spec: packages/components/src/organisms/baroni-app-header/component.json. Docs: https://www.neybarao.com/baroni-ds/components/app-header/. Mobile = menu-button below 48em: the links move into a drawer.';
set.layoutMode = 'VERTICAL';
set.itemSpacing = 32;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = linkSet.y + linkSet.height + 48;

const title = figma.createText();
title.name = 'App header';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'App header';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, linkSet: linkSet.id, set: set.id };
