// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Dropdown menu" page: the Menu item set (Variant x State = 6 variants) and the
// Dropdown menu panel built from Menu item instances, all bound to the menu/* variables, so theme
// and density modes apply. Plus an example under a button. Re-running rebuilds the page.
// Requires the Icon and Button pages and the synced variables.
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
const radius = (n, v) => { for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(r, v); };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/info');
const buttonPage = figma.root.children.find((p) => p.name === 'Button');
await buttonPage.loadAsync();
const buttonSet = buttonPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/md');

let page = figma.root.children.find((p) => p.name === 'Dropdown menu');
if (!page) { page = figma.createPage(); page.name = 'Dropdown menu'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

// Menu item variants.
const items = [];
for (const variant of ['Default', 'Danger']) for (const state of ['Default', 'Hover', 'Disabled']) {
  const d = variant === 'Danger' ? 'menu/item/danger/' : 'menu/item/';
  const fg = state === 'Disabled' ? V('menu/item/text/disabled') : V(`${d}text/${state === 'Hover' ? 'hover' : 'default'}`);
  const bg = state === 'Hover' ? V(`${d}background/hover`) : V('menu/item/background/default');
  const ic = state === 'Disabled' ? V('menu/item/text/disabled') : variant === 'Danger' ? V('menu/item/danger/text/default') : V('menu/item/icon/default');
  const c = figma.createComponent();
  c.name = `Variant=${variant}, State=${state}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.resize(200, 32);
  c.counterAxisAlignItems = 'CENTER';
  c.setBoundVariable('minHeight', V('menu/item/height'));
  c.setBoundVariable('itemSpacing', V('menu/item/gap'));
  for (const p of ['paddingLeft', 'paddingRight']) c.setBoundVariable(p, V('menu/item/padding-inline'));
  radius(c, V('menu/item/radius'));
  c.fills = [paint(bg)];
  const icon = glyph(variant === 'Danger' ? 'delete' : 'edit').createInstance();
  icon.name = 'Icon';
  icon.rescale(16 / 24);
  tint(icon, ic);
  c.appendChild(icon);
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: 'Regular' };
  t.characters = variant === 'Danger' ? 'Delete' : 'Edit';
  t.setBoundVariable('fontSize', V('menu/item/font-size'));
  t.setBoundVariable('lineHeight', V('menu/item/line-height'));
  t.fills = [paint(fg)];
  c.appendChild(t);
  t.layoutGrow = 1;
  page.appendChild(c);
  items.push(c);
}
const itemSet = figma.combineAsVariants(items, page);
itemSet.name = 'Menu item';
itemSet.description = '<baroni-menu-item>. Spec: packages/components/src/atoms/baroni-menu-item/component.json. Bound to menu/item/* variables; theme and density modes apply. Hover = focused item.';
const pLabel = itemSet.addComponentProperty('Label', 'TEXT', 'Edit');
const pIcon = itemSet.addComponentProperty('Icon', 'BOOLEAN', true);
const pGlyph = itemSet.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyph('edit').id);
for (const v of itemSet.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Icon').componentPropertyReferences = { visible: pIcon, mainComponent: pGlyph };
}
itemSet.children.forEach((v, i) => { v.x = 32 + (i % 3) * 232; v.y = 32 + Math.floor(i / 3) * 64; });
itemSet.resize(32 + 3 * 232, 32 + 2 * 64);
itemSet.x = 0; itemSet.y = 120;
itemSet.fills = [paint(V('menu/background/default'))];
itemSet.cornerRadius = 16;

// Dropdown menu panel.
const pick = (variant, state = 'Default') => itemSet.children.find((n) => n.name === `Variant=${variant}, State=${state}`);
const menu = figma.createComponent();
menu.name = 'Dropdown menu';
menu.layoutMode = 'VERTICAL';
menu.primaryAxisSizingMode = 'AUTO';
menu.counterAxisSizingMode = 'FIXED';
menu.resize(216, 100);
for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) menu.setBoundVariable(p, V('menu/padding'));
radius(menu, V('menu/radius'));
menu.fills = [paint(V('menu/background/default'))];
menu.strokes = [paint(V('menu/border/default'))];
menu.strokeAlign = 'INSIDE';
menu.setBoundVariable('strokeWeight', V('menu/border-width'));
if (elevation) await menu.setEffectStyleIdAsync(elevation.id);
const rows = [['Default', 'Hover', 'Edit', 'edit'], ['Default', 'Default', 'Share', 'share'], ['Default', 'Default', 'Download', 'download'], ['Default', 'Disabled', 'Archive', 'archive'], 'separator', ['Danger', 'Default', 'Delete', 'delete']];
for (const r of rows) {
  if (r === 'separator') {
    const sep = figma.createFrame();
    sep.name = 'Separator';
    sep.layoutMode = 'VERTICAL';
    sep.fills = [];
    sep.setBoundVariable('paddingTop', V('menu/padding'));
    sep.setBoundVariable('paddingBottom', V('menu/padding'));
    const line = figma.createRectangle();
    line.name = 'Line';
    line.resize(100, 1);
    line.fills = [paint(V('menu/separator/default'))];
    sep.appendChild(line);
    menu.appendChild(sep);
    sep.layoutSizingHorizontal = 'FILL';
    sep.layoutSizingVertical = 'HUG';
    line.layoutSizingHorizontal = 'FILL';
    continue;
  }
  const [variant, state, label, icon] = r;
  const i = pick(variant, state).createInstance();
  i.setProperties({ [pLabel]: label, [pGlyph]: glyph(icon).id });
  menu.appendChild(i);
  i.layoutSizingHorizontal = 'FILL';
}
page.appendChild(menu);
menu.description = '<baroni-dropdown-menu>. Spec: packages/components/src/molecules/baroni-dropdown-menu/component.json. Docs: https://www.neybarao.com/baroni-ds/components/dropdown-menu/. The open panel; in code it opens from its trigger, flips when there is no room and supports the keyboard.';
menu.x = 0; menu.y = itemSet.y + itemSet.height + 64;

// Example: Actions button with the menu under it.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: bottom-start' });
ex.setBoundVariable('itemSpacing', V('menu/offset'));
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
const btn = buttonSet.children.find((n) => n.name.includes('Variant=Secondary') && n.name.includes('State=Default') && n.name.includes('Size=md') && !n.name.includes('Icon only=True'));
ex.appendChild(btn.createInstance());
ex.appendChild(menu.createInstance());
page.appendChild(ex);
ex.x = 280; ex.y = menu.y;

const title = figma.createText();
title.name = 'Dropdown menu';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Dropdown menu';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, itemSet: itemSet.id, menu: menu.id, example: ex.id };
