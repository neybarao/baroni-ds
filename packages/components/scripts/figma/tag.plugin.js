// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Tag" page: Variant (Neutral, Brand) x Size (sm, md) x State (Default, Disabled) x Removable (False, True)
// = 16 variants bound to tag/*, with Label (text), Icon (boolean) and Glyph (instance swap) properties.
// Removable is a variant because the end padding changes (the remove button sits flush with the end).
// Requires the Icon page (icon-glyphs.plugin.js) and the synced variables. Re-running rebuilds the page.
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const V = (name, col = 'Component') => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === col);
  if (!v) throw new Error(`missing ${col} variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
const radius = (n, v) => { for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) n.setBoundVariable(r, V(v)); };
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = glyphs.children.find((n) => n.name === 'Glyph/line/calendar');
const closeGlyph = glyphs.children.find((n) => n.name === 'Glyph/line/close');
const tint = (inst, fg) => {
  for (const n of inst.findAll((n) => n.type === 'VECTOR')) {
    if (n.strokes.length) n.strokes = [paint(fg)];
    if (n.fills.length) n.fills = [paint(fg)];
  }
};

let page = figma.root.children.find((p) => p.name === 'Tag');
if (!page) { page = figma.createPage(); page.name = 'Tag'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const HEIGHT = { sm: 28, md: 32 };
const LABEL = { neutral: 'Design', brand: 'Status: open' };
const variants = [];
for (const removable of [false, true]) for (const state of ['default', 'disabled']) for (const size of ['sm', 'md']) for (const variant of ['neutral', 'brand']) {
  const dis = state === 'disabled';
  const fg = V(`tag/text/${dis ? 'disabled' : variant}`);
  const c = figma.createComponent();
  c.name = `Variant=${cap(variant)}, Size=${size}, State=${cap(state)}, Removable=${removable ? 'True' : 'False'}`;
  c.layoutMode = 'HORIZONTAL';
  c.counterAxisAlignItems = 'CENTER';
  c.resize(100, HEIGHT[size]);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('height', V(`tag/height/${size}`));
  c.setBoundVariable('itemSpacing', V('tag/gap'));
  c.setBoundVariable('paddingLeft', V(`tag/padding-inline/${size}`));
  if (!removable) c.setBoundVariable('paddingRight', V(`tag/padding-inline/${size}`));
  else c.paddingRight = 0;
  radius(c, 'tag/radius');
  c.fills = [paint(V(`tag/background/${dis ? 'disabled' : variant}`))];
  c.strokes = [paint(V(dis ? 'tag/background/disabled' : `tag/border/${variant}`))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('tag/border-width'));
  const icon = glyph.createInstance();
  icon.name = 'Icon';
  icon.rescale(16 / 24);
  tint(icon, fg);
  icon.visible = false;
  c.appendChild(icon);
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: 'Medium' };
  t.characters = LABEL[variant];
  t.setBoundVariable('fontSize', V(`tag/font-size/${size}`));
  t.setBoundVariable('lineHeight', V(`tag/line-height/${size}`));
  t.setBoundVariable('fontWeight', V('tag/font-weight'));
  t.fills = [paint(fg)];
  c.appendChild(t);
  if (removable) {
    const b = figma.createFrame();
    b.name = 'Remove';
    b.layoutMode = 'HORIZONTAL';
    b.primaryAxisAlignItems = 'CENTER';
    b.counterAxisAlignItems = 'CENTER';
    b.resize(HEIGHT[size] - 2, HEIGHT[size] - 2);
    b.fills = [];
    radius(b, 'tag/radius');
    const x = closeGlyph.createInstance();
    x.name = 'Close';
    x.rescale(16 / 24);
    tint(x, fg);
    b.appendChild(x);
    c.appendChild(b);
  }
  page.appendChild(c);
  variants.push(c);
}
const set = figma.combineAsVariants(variants, page);
set.name = 'Tag';
set.description = '<baroni-tag>. Spec: packages/components/src/atoms/baroni-tag/component.json. Docs: https://www.neybarao.com/baroni-ds/components/tag/. The remove button fires baroni-remove; its accessible name is "Remove <label>".';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Tag');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', false);
const pGlyph = set.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyph.id);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Icon').componentPropertyReferences = { visible: pIcon, mainComponent: pGlyph };
}
// Grid: variant x size across, state x removable down.
let y = 32, maxW = 0;
for (const removable of ['False', 'True']) for (const state of ['Default', 'Disabled']) {
  let x = 32;
  for (const size of ['sm', 'md']) for (const variant of ['Neutral', 'Brand']) {
    const v = set.children.find((n) => n.name === `Variant=${variant}, Size=${size}, State=${state}, Removable=${removable}`);
    v.x = x; v.y = y;
    x += 168;
  }
  maxW = Math.max(maxW, x);
  y += 56;
}
set.resize(maxW, y);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const title = figma.createText();
title.name = 'Tag';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Tag';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
