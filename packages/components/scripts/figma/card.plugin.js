// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Card" page: the Card set (Variant = Outlined, Elevated, Filled) bound to card/* variables, with
// Heading, Body, Show media and Show footer properties. Requires the Button page and synced variables.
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
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });
const bp = figma.root.children.find((p) => p.name === 'Button');
await bp.loadAsync();
const buttonSet = bp.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const btn = buttonSet.children.find((n) => n.name === 'Variant=Secondary, State=Default, Size=sm, Icon only=False');
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/sm');

let page = figma.root.children.find((p) => p.name === 'Card');
if (!page) { page = figma.createPage(); page.name = 'Card'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const text = (name, chars, style, size, lh, color) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(V(color))];
  return t;
};
const parts = new Map();
const comps = ['outlined', 'elevated', 'filled'].map((v) => {
  const c = figma.createComponent();
  c.name = `Variant=${v[0].toUpperCase() + v.slice(1)}`;
  c.layoutMode = 'VERTICAL';
  c.resize(320, 200);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.clipsContent = true;
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('card/radius'));
  c.fills = [paint(V(v === 'outlined' ? 'card/background/default' : `card/background/${v}`))];
  if (v === 'outlined') {
    c.strokes = [paint(V('card/border/default'))];
    c.strokeAlign = 'INSIDE';
    c.setBoundVariable('strokeWeight', V('card/border-width'));
  }
  const media = figma.createRectangle();
  media.name = 'Media';
  media.resize(320, 160);
  media.fills = [paint(V('color/brand/subtle', 'Theme'))];
  c.appendChild(media);
  media.layoutSizingHorizontal = 'FILL';
  const content = figma.createAutoLayout('VERTICAL', { name: 'Content' });
  content.fills = [];
  content.setBoundVariable('itemSpacing', V('card/gap'));
  for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) content.setBoundVariable(p, V('card/padding/md'));
  c.appendChild(content);
  content.layoutSizingHorizontal = 'FILL';
  const h = text('Heading', 'Design tokens', 'SemiBold', 'card/heading-font-size', 'card/heading-line-height', 'card/text/default');
  h.setBoundVariable('fontWeight', V('card/heading-font-weight'));
  const b = text('Body', 'Colors, spacing and type in three tiers.', 'Regular', 'card/font-size', 'card/line-height', 'card/text/body');
  for (const t of [h, b]) { content.appendChild(t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  const footer = figma.createAutoLayout('HORIZONTAL', { name: 'Footer' });
  footer.fills = [];
  footer.setBoundVariable('itemSpacing', V('card/footer-gap'));
  footer.setBoundVariable('paddingTop', V('card/gap'));
  footer.appendChild(btn.createInstance());
  content.appendChild(footer);
  page.appendChild(c);
  parts.set(c.id, { media, h, b, footer, v });
  return c;
});
const set = figma.combineAsVariants(comps, page);
set.name = 'Card';
set.description = '<baroni-card>. Spec: packages/components/src/molecules/baroni-card/component.json. Docs: https://www.neybarao.com/baroni-ds/components/card/. Replace the Media fill with an image. In code: padding none/sm/md/lg and href (whole card clickable).';
const pH = set.addComponentProperty('Heading', 'TEXT', 'Design tokens');
const pB = set.addComponentProperty('Body', 'TEXT', 'Colors, spacing and type in three tiers.');
const pM = set.addComponentProperty('Show media', 'BOOLEAN', true);
const pF = set.addComponentProperty('Show footer', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.h.componentPropertyReferences = { characters: pH };
  r.b.componentPropertyReferences = { characters: pB };
  r.media.componentPropertyReferences = { visible: pM };
  r.footer.componentPropertyReferences = { visible: pF };
  if (r.v === 'elevated' && elevation) await c.setEffectStyleIdAsync(elevation.id);
}
set.layoutMode = 'HORIZONTAL';
set.itemSpacing = 32;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

const title = figma.createText();
title.name = 'Card';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Card';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
