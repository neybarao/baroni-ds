// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Breadcrumb" page: the Breadcrumb item set (State = Default, Hover, Current × Separator = True, False)
// bound to the breadcrumb/* variables, with Label and Icon properties, a Breadcrumb more component (the menu button of
// a collapsed trail) and the Breadcrumb set (Collapsed = False, True) made of their instances. Requires the Icon page and the synced variables. Re-running rebuilds the page.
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

let page = figma.root.children.find((p) => p.name === 'Breadcrumb');
if (!page) { page = figma.createPage(); page.name = 'Breadcrumb'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const TEXT = { Default: 'default', Hover: 'hover', Current: 'current' };
const parts = new Map();
const comps = [];
for (const state of ['Default', 'Hover', 'Current']) {
  for (const sep of [true, false]) {
    const color = V(`breadcrumb/text/${TEXT[state]}`);
    const c = figma.createComponent();
    c.name = `State=${state}, Separator=${sep ? 'True' : 'False'}`;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'AUTO';
    c.counterAxisAlignItems = 'CENTER';
    c.setBoundVariable('itemSpacing', V('breadcrumb/gap'));
    c.fills = [];
    if (sep) {
      const s = glyph('chevron-right').createInstance();
      s.name = 'Separator';
      s.rescale(16 / 24);
      tint(s, V('breadcrumb/separator/default'));
      c.appendChild(s);
    }
    const link = figma.createAutoLayout('HORIZONTAL', { name: 'Link' });
    link.counterAxisAlignItems = 'CENTER';
    link.setBoundVariable('itemSpacing', V('breadcrumb/icon-gap'));
    link.fills = [];
    const icon = glyph('home').createInstance();
    icon.name = 'Icon';
    icon.rescale(16 / 24);
    tint(icon, color);
    icon.visible = false;
    link.appendChild(icon);
    const t = figma.createText();
    t.name = 'Label';
    t.fontName = { family: 'Geist', style: state === 'Current' ? 'Medium' : 'Regular' };
    t.characters = state === 'Current' ? 'Current page' : 'Page';
    t.setBoundVariable('fontSize', V('breadcrumb/font-size'));
    t.setBoundVariable('lineHeight', V('breadcrumb/line-height'));
    if (state === 'Current') t.setBoundVariable('fontWeight', V('breadcrumb/current-font-weight'));
    if (state === 'Hover') t.textDecoration = 'UNDERLINE';
    t.fills = [paint(color)];
    link.appendChild(t);
    c.appendChild(link);
    page.appendChild(c);
    parts.set(c.id, { t, icon });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Breadcrumb item';
set.description = '<baroni-breadcrumb-item>. Spec: packages/components/src/atoms/baroni-breadcrumb-item/component.json. Docs: https://www.neybarao.com/baroni-ds/components/breadcrumb/. Separator off on the first item; Current = the page you are on (aria-current=page).';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Page');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', false);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.t.componentPropertyReferences = { characters: pLabel };
  r.icon.componentPropertyReferences = { visible: pIcon };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 32;
set.counterAxisSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.resize(520, 120);
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Breadcrumb trail.
const variant = (state, sep) => set.children.find((n) => n.name === `State=${state}, Separator=${sep ? 'True' : 'False'}`);
const key = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
// The menu button of a collapsed trail: separator + more-horizontal button.
const more = figma.createComponent();
more.name = 'Breadcrumb more';
more.layoutMode = 'HORIZONTAL';
more.primaryAxisSizingMode = 'AUTO';
more.counterAxisSizingMode = 'AUTO';
more.counterAxisAlignItems = 'CENTER';
more.setBoundVariable('itemSpacing', V('breadcrumb/gap'));
more.fills = [];
const msep = glyph('chevron-right').createInstance();
msep.name = 'Separator';
msep.rescale(16 / 24);
tint(msep, V('breadcrumb/separator/default'));
more.appendChild(msep);
const mbtn = figma.createAutoLayout('HORIZONTAL', { name: 'Button' });
mbtn.counterAxisAlignItems = 'CENTER';
mbtn.setBoundVariable('paddingLeft', V('breadcrumb/more-padding-inline'));
mbtn.setBoundVariable('paddingRight', V('breadcrumb/more-padding-inline'));
for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) mbtn.setBoundVariable(r, V('breadcrumb/radius'));
mbtn.fills = [];
const dots = glyph('more-horizontal').createInstance();
dots.name = 'Icon';
dots.rescale(16 / 24);
tint(dots, V('breadcrumb/text/default'));
mbtn.appendChild(dots);
more.appendChild(mbtn);
more.description = 'Menu button of a collapsed <baroni-breadcrumb> (max-items). In code it opens a dropdown menu with the hidden pages as links.';
page.appendChild(more);
more.x = 600; more.y = 260;

const trails = [false, true].map((collapsed) => {
  const trail = figma.createComponent();
  trail.name = `Collapsed=${collapsed ? 'True' : 'False'}`;
  trail.layoutMode = 'HORIZONTAL';
  trail.primaryAxisSizingMode = 'AUTO';
  trail.counterAxisSizingMode = 'AUTO';
  trail.counterAxisAlignItems = 'CENTER';
  trail.setBoundVariable('itemSpacing', V('breadcrumb/gap'));
  trail.fills = [];
  const steps = collapsed
    ? [['Default', false, 'Home', true], 'more', ['Default', true, 'Design systems', false], ['Default', true, 'Components', false], ['Current', true, 'Breadcrumb', false]]
    : [['Default', false, 'Home', true], ['Default', true, 'Projects', false], ['Default', true, 'Design systems', false], ['Current', true, 'Baroni', false]];
  for (const step of steps) {
    if (step === 'more') { trail.appendChild(more.createInstance()); continue; }
    const [state, sep, label, withIcon] = step;
    const i = variant(state, sep).createInstance();
    trail.appendChild(i);
    i.setProperties({ [key(i, 'Label')]: label, [key(i, 'Icon')]: withIcon });
  }
  page.appendChild(trail);
  return trail;
});
const trail = figma.combineAsVariants(trails, page);
trail.name = 'Breadcrumb';
trail.description = '<baroni-breadcrumb>. Spec: packages/components/src/molecules/baroni-breadcrumb/component.json. First item without separator, last item Current. Collapsed = max-items: first item, the menu button, then the last items.';
trail.layoutMode = 'VERTICAL';
trail.itemSpacing = 24;
trail.paddingLeft = trail.paddingRight = trail.paddingTop = trail.paddingBottom = 24;
trail.primaryAxisSizingMode = 'AUTO';
trail.counterAxisSizingMode = 'AUTO';
trail.fills = [paint(V('color/background/canvas', 'Theme'))];
trail.cornerRadius = 16;
trail.x = 600; trail.y = 120;
more.y = trail.y + trail.height + 40;

const title = figma.createText();
title.name = 'Breadcrumb';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Breadcrumb';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, trail: trail.id, variants: set.children.length };
