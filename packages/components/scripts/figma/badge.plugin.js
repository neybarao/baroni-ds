// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Badge" page: one component set, Variant (6) x Appearance (2) x Size (2) = 24 variants,
// every fill, text, padding, gap and radius bound to the badge/* variables, so theme modes apply.
// Properties: Label (text), Icon (boolean) and Glyph (instance swap). Re-running rebuilds the set.
// Requires the Icon page (icon-glyphs.plugin.js) and the synced variables.
const VARIANTS = ['neutral', 'brand', 'info', 'success', 'warning', 'danger'];
const APPEARANCES = ['subtle', 'solid'];
const SIZES = ['sm', 'md'];
const LABELS = { neutral: 'Draft', brand: 'New', info: 'In review', success: 'Paid', warning: 'Expiring', danger: 'Failed' };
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
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = glyphs.children.find((n) => n.name === 'Glyph/line/info') || glyphs.children.find((n) => n.name.startsWith('Glyph/line/'));

let page = figma.root.children.find((p) => p.name === 'Badge');
if (!page) { page = figma.createPage(); page.name = 'Badge'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const variants = [];
for (const size of SIZES) for (const appearance of APPEARANCES) for (const variant of VARIANTS) {
  const fg = V(`badge/${variant}/text/${appearance}`);
  const c = figma.createComponent();
  c.name = `Variant=${cap(variant)}, Appearance=${cap(appearance)}, Size=${size}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'AUTO';
  c.counterAxisAlignItems = 'CENTER';
  c.setBoundVariable('itemSpacing', V('badge/gap'));
  for (const p of ['paddingLeft', 'paddingRight']) c.setBoundVariable(p, V('badge/padding-inline'));
  for (const p of ['paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('badge/padding-block'));
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('badge/radius'));
  c.fills = [paint(V(`badge/${variant}/background/${appearance}`))];
  const icon = glyph.createInstance();
  icon.name = 'Icon';
  icon.rescale(16 / 24);
  for (const n of icon.findAll((n) => n.type === 'VECTOR')) {
    if (n.strokes.length) n.strokes = [paint(fg)];
    if (n.fills.length) n.fills = [paint(fg)];
  }
  icon.visible = false;
  c.appendChild(icon);
  const t = figma.createText();
  t.name = 'Label';
  t.fontName = { family: 'Geist', style: 'Medium' };
  t.characters = LABELS[variant];
  t.setBoundVariable('fontSize', V(`badge/font-size/${size}`));
  t.setBoundVariable('lineHeight', V(`badge/line-height/${size}`));
  t.setBoundVariable('fontWeight', V('badge/font-weight'));
  t.fills = [paint(fg)];
  c.appendChild(t);
  page.appendChild(c);
  variants.push(c);
}

const set = figma.combineAsVariants(variants, page);
set.name = 'Badge';
set.description = '<baroni-badge>. Spec: packages/components/src/atoms/baroni-badge/component.json. Docs: https://www.neybarao.com/baroni-ds/components/badge/. Bound to badge/* variables; theme modes apply.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Badge');
const pIcon = set.addComponentProperty('Icon', 'BOOLEAN', false);
const pGlyph = set.addComponentProperty('Glyph', 'INSTANCE_SWAP', glyph.id);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
  v.findOne((n) => n.name === 'Icon').componentPropertyReferences = { visible: pIcon, mainComponent: pGlyph };
}
// Grid: variants across, appearance x size down.
let y = 32, maxW = 0;
for (const size of SIZES) for (const appearance of APPEARANCES) {
  let x = 32;
  for (const variant of VARIANTS) {
    const v = set.children.find((n) => n.name === `Variant=${cap(variant)}, Appearance=${cap(appearance)}, Size=${size}`);
    v.x = x; v.y = y;
    x += 120;
  }
  maxW = Math.max(maxW, x);
  y += 48;
}
set.resize(maxW, y);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const title = figma.createText();
title.name = 'Badge';
title.fontName = { family: 'Geist', style: 'Medium' };
title.characters = 'Badge';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, glyph: glyph.name };
