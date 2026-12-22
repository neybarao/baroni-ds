// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Tabs" page: the Tab component set (Style = Underline, Pill × Orientation = Horizontal, Vertical ×
// State = Default, Hover, Selected, Disabled, Focus × Icon = False, True) bound to the tabs/tab/* variables, with Label
// and Glyph (instance swap) properties; the Tabs set (Style × Orientation) made of Tab instances (underline styles over
// the divider, tabs/border/*); and an example with a panel. Requires the Icon page and synced variables.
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
for (const style of ['Underline', 'Pill']) for (const orientation of ['Horizontal', 'Vertical']) for (const state of STATES) {
  for (const withIcon of [false, true]) {
    const pill = style === 'Pill';
    const vertical = orientation === 'Vertical';
    const colorName = pill && state === 'Selected' ? 'tabs/tab/text/pill-selected' : `tabs/tab/text/${TEXT[state]}`;
    const color = V(colorName);
    const c = figma.createComponent();
    c.name = `Style=${style}, Orientation=${orientation}, State=${state}, Icon=${withIcon ? 'True' : 'False'}`;
    c.layoutMode = 'HORIZONTAL';
    c.resize(vertical ? 180 : 80, 36);
    c.primaryAxisSizingMode = vertical ? 'FIXED' : 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('height', V('tabs/tab/height'));
    c.setBoundVariable('paddingLeft', V('tabs/tab/padding-inline'));
    c.setBoundVariable('paddingRight', V('tabs/tab/padding-inline'));
    c.setBoundVariable('itemSpacing', V('tabs/tab/icon-gap'));
    const corners = pill
      ? ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']
      : vertical ? ['topLeftRadius', 'bottomLeftRadius'] : ['topLeftRadius', 'topRightRadius'];
    for (const r of corners) c.setBoundVariable(r, V(pill ? 'tabs/tab/pill-radius' : 'tabs/tab/radius'));
    c.fills = pill && state === 'Hover' ? [paint(V('tabs/tab/background/hover'))] : pill && state === 'Selected' ? [paint(V('tabs/tab/background/pill-selected'))] : [];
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
    if (state === 'Selected' && !pill) {
      const ind = figma.createRectangle();
      ind.name = 'Indicator';
      c.appendChild(ind);
      ind.layoutPositioning = 'ABSOLUTE';
      if (vertical) {
        ind.resize(2, c.height);
        ind.setBoundVariable('width', V('tabs/tab/indicator-width'));
        ind.constraints = { horizontal: 'MAX', vertical: 'STRETCH' };
        ind.x = c.width - ind.width;
        ind.y = 0;
      } else {
        ind.resize(c.width, 2);
        ind.setBoundVariable('height', V('tabs/tab/indicator-width'));
        ind.constraints = { horizontal: 'STRETCH', vertical: 'MAX' };
        ind.x = 0;
        ind.y = c.height - ind.height;
      }
      ind.fills = [paint(V('tabs/tab/indicator/selected'))];
    }
    if (state === 'Focus') {
      c.strokes = [paint(V('focus-ring/color'))];
      c.strokeAlign = pill ? 'OUTSIDE' : 'INSIDE';
      c.setBoundVariable('strokeWeight', V('focus-ring/width'));
    } else if (pill && state === 'Selected') {
      c.strokes = [paint(V('tabs/tab/border/pill-selected'))];
      c.strokeAlign = 'INSIDE';
      c.setBoundVariable('strokeWeight', V('tabs/border-width'));
    }
    page.appendChild(c);
    parts.set(c.id, { t, icon });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Tab';
set.description = '<baroni-tab> inside <baroni-tabs>. Spec: packages/components/src/atoms/baroni-tab/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tabs/. Underline: selected = text color + indicator line (under it, or on the inline-end edge when vertical). Pill: selected = tinted fill + brand border. Height follows density.';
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
set.resize(1240, 200);
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Tabs: Tab instances in a row (or a column), underline styles over the divider.
const variant = (style, orientation, state, icon = false) =>
  set.children.find((n) => n.name === `Style=${style}, Orientation=${orientation}, State=${state}, Icon=${icon ? 'True' : 'False'}`);
const labelKey = (inst) => Object.keys(inst.componentProperties).find((k) => k.startsWith('Label'));
const lists = [];
for (const style of ['Underline', 'Pill']) for (const orientation of ['Horizontal', 'Vertical']) {
  const vertical = orientation === 'Vertical';
  const l = figma.createComponent();
  l.name = `Style=${style}, Orientation=${orientation}`;
  l.layoutMode = vertical ? 'VERTICAL' : 'HORIZONTAL';
  l.primaryAxisSizingMode = 'AUTO';
  l.counterAxisSizingMode = 'AUTO';
  l.setBoundVariable('itemSpacing', V('tabs/gap'));
  l.fills = [];
  if (style === 'Underline') {
    l.strokes = [paint(V('tabs/border/default'))];
    l.strokeAlign = 'INSIDE';
    l.strokeTopWeight = 0; l.strokeLeftWeight = 0; l.strokeRightWeight = 0; l.strokeBottomWeight = 0;
    l.setBoundVariable(vertical ? 'strokeRightWeight' : 'strokeBottomWeight', V('tabs/border-width'));
  }
  for (const [state, label] of [['Selected', 'General'], ['Default', 'Notifications'], ['Default', 'Billing'], ['Disabled', 'Security']]) {
    const i = variant(style, orientation, state).createInstance();
    l.appendChild(i);
    i.setProperties({ [labelKey(i)]: label });
  }
  page.appendChild(l);
  lists.push(l);
}
const list = figma.combineAsVariants(lists, page);
list.name = 'Tabs';
list.description = '<baroni-tabs>. Spec: packages/components/src/molecules/baroni-tabs/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tabs/. Style = variant attribute, Orientation = orientation attribute. Swap labels and states per tab.';
list.layoutMode = 'HORIZONTAL';
list.counterAxisAlignItems = 'MIN';
list.itemSpacing = 40;
list.paddingLeft = list.paddingRight = list.paddingTop = list.paddingBottom = 32;
list.primaryAxisSizingMode = 'AUTO';
list.counterAxisSizingMode = 'AUTO';
list.fills = [paint(V('color/background/canvas', 'Theme'))];
list.cornerRadius = 16;
list.x = 0; list.y = set.y + set.height + 80;

// Example: the list with a panel under it.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: settings' });
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
ex.appendChild(list.children.find((n) => n.name === 'Style=Underline, Orientation=Horizontal').createInstance());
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
ex.x = list.x + list.width + 80; ex.y = list.y;

const title = figma.createText();
title.name = 'Tabs';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Tabs';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, list: list.id, example: ex.id, variants: set.children.length };
