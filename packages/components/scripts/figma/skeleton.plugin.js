// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Skeleton" page: the Skeleton set (Shape = Text 1 line, Text 3 lines, Rect, Circle) bound to skeleton/*.
// Resize instances to match the content they stand for; text lines here use the 14px body size.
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
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });

let page = figma.root.children.find((p) => p.name === 'Skeleton');
if (!page) { page = figma.createPage(); page.name = 'Skeleton'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const bar = (w) => {
  const r = figma.createRectangle();
  r.name = 'Line';
  r.resize(w, 14);
  r.fills = [paint(V('skeleton/background/default'))];
  radius(r, 'skeleton/radius/text');
  return r;
};
const comps = [];
for (const [shape, lines] of [['Text', 1], ['Text', 3], ['Rect', 0], ['Circle', 0]]) {
  const c = figma.createComponent();
  c.name = `Shape=${shape}, Lines=${lines || 1}`;
  c.fills = [];
  if (shape === 'Text') {
    c.layoutMode = 'VERTICAL';
    c.itemSpacing = 7;
    c.resize(240, 14);
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    for (let i = 0; i < lines; i++) {
      const b = bar(240);
      c.appendChild(b);
      if (i === lines - 1 && lines > 1) b.resize(144, 14);
      else b.layoutSizingHorizontal = 'FILL';
    }
  } else {
    const size = shape === 'Rect' ? [240, 64] : [40, 40];
    c.resize(size[0], size[1]);
    if (shape === 'Rect') c.setBoundVariable('height', V('skeleton/rect-height'));
    else { c.setBoundVariable('width', V('skeleton/circle-size')); c.setBoundVariable('height', V('skeleton/circle-size')); }
    c.fills = [paint(V('skeleton/background/default'))];
    radius(c, shape === 'Rect' ? 'skeleton/radius/rect' : 'skeleton/radius/circle');
  }
  page.appendChild(c);
  comps.push(c);
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Skeleton';
set.description = '<baroni-skeleton>. Spec: packages/components/src/atoms/baroni-skeleton/component.json. Pulses in code (stops with reduced motion). Resize to match the real content.';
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
title.name = 'Skeleton';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Skeleton';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
