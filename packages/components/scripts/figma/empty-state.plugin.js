// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Empty state" page: the Empty state set (Size = sm, md) bound to empty-state/* variables, with Heading,
// Body, Show icon and Show actions properties. Requires the Icon page (Glyph/line/inbox) and the Button page.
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
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const inbox = glyphs.children.find((n) => n.name === 'Glyph/line/inbox') || glyphs.children.find((n) => n.name === 'Glyph/line/info');
const bp = figma.root.children.find((p) => p.name === 'Button');
await bp.loadAsync();
const buttonSet = bp.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const btn = (v) => buttonSet.children.find((n) => n.name === `Variant=${v}, State=Default, Size=sm, Icon only=False`);

let page = figma.root.children.find((p) => p.name === 'Empty state');
if (!page) { page = figma.createPage(); page.name = 'Empty state'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const BOX = { sm: 40, md: 64 };
const ICON = { sm: 24, md: 32 };
const parts = new Map();
const comps = ['sm', 'md'].map((size) => {
  const c = figma.createComponent();
  c.name = `Size=${size}`;
  c.layoutMode = 'VERTICAL';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(size === 'sm' ? 360 : 480, 200);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V(`empty-state/gap/${size}`));
  for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) c.setBoundVariable(p, V(`empty-state/padding/${size}`));
  c.fills = [];
  const circle = figma.createAutoLayout('HORIZONTAL', { name: 'Icon' });
  circle.primaryAxisAlignItems = 'CENTER';
  circle.counterAxisAlignItems = 'CENTER';
  circle.primaryAxisSizingMode = 'FIXED';
  circle.counterAxisSizingMode = 'FIXED';
  circle.resize(BOX[size], BOX[size]);
  circle.setBoundVariable('width', V(`empty-state/icon-box/${size}`));
  circle.setBoundVariable('height', V(`empty-state/icon-box/${size}`));
  circle.setBoundVariable('topLeftRadius', V('empty-state/radius'));
  circle.setBoundVariable('topRightRadius', V('empty-state/radius'));
  circle.setBoundVariable('bottomLeftRadius', V('empty-state/radius'));
  circle.setBoundVariable('bottomRightRadius', V('empty-state/radius'));
  circle.fills = [paint(V('empty-state/background/icon'))];
  const icon = inbox.createInstance();
  icon.rescale(ICON[size] / 24);
  tint(icon, V('empty-state/icon/default'));
  circle.appendChild(icon);
  c.appendChild(circle);
  const h = figma.createText();
  h.name = 'Heading';
  h.fontName = { family: 'Geist', style: 'SemiBold' };
  h.characters = 'No invoices yet';
  h.setBoundVariable('fontSize', V(`empty-state/heading-font-size/${size}`));
  h.setBoundVariable('lineHeight', V(`empty-state/heading-line-height/${size}`));
  h.setBoundVariable('fontWeight', V('empty-state/heading-font-weight'));
  h.fills = [paint(V('empty-state/text/default'))];
  h.textAlignHorizontal = 'CENTER';
  const b = figma.createText();
  b.name = 'Body';
  b.fontName = { family: 'Geist', style: 'Regular' };
  b.characters = 'Invoices you send will show up here, with their payment status.';
  b.setBoundVariable('fontSize', V('empty-state/font-size'));
  b.setBoundVariable('lineHeight', V('empty-state/line-height'));
  b.fills = [paint(V('empty-state/text/body'))];
  b.textAlignHorizontal = 'CENTER';
  for (const t of [h, b]) { c.appendChild(t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  const actions = figma.createAutoLayout('HORIZONTAL', { name: 'Actions' });
  actions.fills = [];
  actions.setBoundVariable('itemSpacing', V('empty-state/actions-gap'));
  actions.setBoundVariable('paddingTop', V('empty-state/actions-margin'));
  actions.appendChild(btn('Primary').createInstance());
  actions.appendChild(btn('Secondary').createInstance());
  c.appendChild(actions);
  page.appendChild(c);
  parts.set(c.id, { circle, h, b, actions });
  return c;
});
const set = figma.combineAsVariants(comps, page);
set.name = 'Empty state';
set.description = '<baroni-empty-state>. Spec: packages/components/src/molecules/baroni-empty-state/component.json. Docs: https://www.neybarao.com/baroni-ds/components/empty-state/. sm inside cards, tables and panels; md for a page or section. Swap the glyph for the context (search for no results).';
const pH = set.addComponentProperty('Heading', 'TEXT', 'No invoices yet');
const pB = set.addComponentProperty('Body', 'TEXT', 'Invoices you send will show up here, with their payment status.');
const pI = set.addComponentProperty('Show icon', 'BOOLEAN', true);
const pA = set.addComponentProperty('Show actions', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.h.componentPropertyReferences = { characters: pH };
  r.b.componentPropertyReferences = { characters: pB };
  r.circle.componentPropertyReferences = { visible: pI };
  r.actions.componentPropertyReferences = { visible: pA };
}
set.layoutMode = 'HORIZONTAL';
set.counterAxisAlignItems = 'CENTER';
set.itemSpacing = 32;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

const title = figma.createText();
title.name = 'Empty state';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Empty state';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
