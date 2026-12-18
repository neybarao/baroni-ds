// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Tabs" page: the Tab component set (State = Default, Hover, Selected, Disabled, Focus × Icon = False, True)
// bound to the tabs/tab/* variables, with Label and Glyph (instance swap) properties; the Tabs list made of Tab
// instances over the divider (tabs/border/*); and an example with a panel. Requires the Icon page and synced variables.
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
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/info');

let page = figma.root.children.find((p) => p.name === 'Tabs');
if (!page) { page = figma.createPage(); page.name = 'Tabs'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const STATES = ['Default', 'Hover', 'Selected', 'Disabled', 'Focus'];
const TEXT = { Default: 'default', Hover: 'hover', Selected: 'selected', Disabled: 'disabled', Focus: 'default' };
const parts = new Map();
const comps = [];
for (const state of STATES) {
  for (const withIcon of [false, true]) {
    const color = V(`tabs/tab/text/${TEXT[state]}`);
    const c = figma.createComponent();
    c.name = `State=${state}, Icon=${withIcon ? 'True' : 'False'}`;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('height', V('tabs/tab/height'));
    c.setBoundVariable('paddingLeft', V('tabs/tab/padding-inline'));
    c.setBoundVariable('paddingRight', V('tabs/tab/padding-inline'));
    c.setBoundVariable('itemSpacing', V('tabs/tab/icon-gap'));
    c.setBoundVariable('topLeftRadius', V('tabs/tab/radius'));
    c.setBoundVariable('topRightRadius', V('tabs/tab/radius'));
    c.fills = [];
    let icon = null;
    if (withIcon) {
      icon = glyph('bell').createInstance();
      icon.name = 'Icon';
      icon.rescale(16 / 24);
      tint(icon, color);
      c.appendChild(icon);
    }
    const t = figma.createText();
    t.name = 'Label';
    t.fontName = { family: 'Geist', style: 'Medium' };
    t.characters = state === 'Selected' ? 'Selected' : 'Tab';
    t.setBoundVariable('fontSize', V('tabs/tab/font-size'));
    t.setBoundVariable('lineHeight', V('tabs/tab/line-height'));
    t.setBoundVariable('fontWeight', V('tabs/tab/font-weight'));
    t.fills = [paint(color)];
    c.appendChild(t);
    if (state === 'Selected') {
      const ind = figma.createRectangle();
      ind.name = 'Indicator';
      c.appendChild(ind);
      ind.layoutPositioning = 'ABSOLUTE';
      ind.resize(c.width, 2);
      ind.setBoundVariable('height', V('tabs/tab/indicator-width'));
      ind.fills = [paint(V('tabs/tab/indicator/selected'))];
      ind.constraints = { horizontal: 'STRETCH', vertical: 'MAX' };
      ind.x = 0;
      ind.y = c.height - ind.height;
    }
    if (state === 'Focus') {
      c.strokes = [paint(V('focus-ring/color'))];
      c.strokeAlign = 'INSIDE';
      c.setBoundVariable('strokeWeight', V('focus-ring/width'));
    }
    page.appendChild(c);
    parts.set(c.id, { t, icon });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Tab';
set.description = '<baroni-tab> inside <baroni-tabs>. Spec: packages/components/src/atoms/baroni-tab/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tabs/. Selected = text color + indicator line; height follows density.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Tab');
const pGlyph = set.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyph('bell').id);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.t.componentPropertyReferences = { characters: pLabel };
  if (r.icon) r.icon.componentPropertyReferences = { mainComponent: pGlyph };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 24;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.resize(560, 200);
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Tabs: a row of Tab instances over the divider.
const variant = (state, icon = false) => set.children.find((n) => n.name === `State=${state}, Icon=${icon ? 'True' : 'False'}`);
const list = figma.createComponent();
list.name = 'Tabs';
list.layoutMode = 'HORIZONTAL';
list.primaryAxisSizingMode = 'AUTO';
list.counterAxisSizingMode = 'AUTO';
list.setBoundVariable('itemSpacing', V('tabs/gap'));
list.fills = [];
list.strokes = [paint(V('tabs/border/default'))];
list.strokeAlign = 'INSIDE';
list.strokeTopWeight = 0; list.strokeLeftWeight = 0; list.strokeRightWeight = 0;
list.setBoundVariable('strokeBottomWeight', V('tabs/border-width'));
const labelKey = (inst) => Object.keys(inst.componentProperties).find((k) => k.startsWith('Label'));
for (const [state, label] of [['Selected', 'General'], ['Default', 'Notifications'], ['Default', 'Billing'], ['Disabled', 'Security']]) {
  const i = variant(state).createInstance();
  list.appendChild(i);
  i.setProperties({ [labelKey(i)]: label });
}
list.description = '<baroni-tabs>. Spec: packages/components/src/molecules/baroni-tabs/component.json. Swap labels and states per tab; the selected tab shows the indicator over the divider.';
page.appendChild(list);
list.x = 640; list.y = 120;

// Example: the list with a panel under it.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: settings' });
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
ex.appendChild(list.createInstance());
const panel = figma.createAutoLayout('VERTICAL', { name: 'Panel' });
panel.fills = [];
panel.setBoundVariable('paddingTop', V('tabs/panel-padding'));
const pt = figma.createText();
pt.fontName = { family: 'Geist', style: 'Regular' };
pt.characters = 'Name, language and time zone.';
pt.setBoundVariable('fontSize', V('tabs/tab/font-size'));
pt.setBoundVariable('lineHeight', V('tabs/tab/line-height'));
pt.fills = [paint(V('color/text/secondary', 'Theme'))];
panel.appendChild(pt);
ex.appendChild(panel);
page.appendChild(ex);
ex.x = 640; ex.y = 240;

const title = figma.createText();
title.name = 'Tabs';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Tabs';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, list: list.id, example: ex.id, variants: set.children.length };
