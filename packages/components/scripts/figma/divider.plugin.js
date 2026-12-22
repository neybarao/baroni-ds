// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Divider" page: the Divider set (Orientation Horizontal/Vertical × Strong False/True) bound to divider/*,
// with Show label + Label properties on the horizontal variants. Resize instances to fit the layout.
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

let page = figma.root.children.find((p) => p.name === 'Divider');
if (!page) { page = figma.createPage(); page.name = 'Divider'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const rule = (name, color, vertical) => {
  const r = figma.createRectangle();
  r.name = name;
  r.resize(vertical ? 1 : 120, vertical ? 40 : 1);
  r.fills = [paint(V(color))];
  r.setBoundVariable(vertical ? 'width' : 'height', V('divider/border-width'));
  return r;
};
const comps = [];
const labels = [];
for (const orientation of ['Horizontal', 'Vertical']) {
  for (const strong of ['False', 'True']) {
    const color = strong === 'True' ? 'divider/border/strong' : 'divider/border/default';
    const c = figma.createComponent();
    c.name = `Orientation=${orientation}, Strong=${strong}`;
    c.fills = [];
    if (orientation === 'Horizontal') {
      c.layoutMode = 'HORIZONTAL';
      c.counterAxisAlignItems = 'CENTER';
      c.setBoundVariable('itemSpacing', V('divider/label-gap'));
      c.resize(320, 20);
      c.primaryAxisSizingMode = 'FIXED';
      c.counterAxisSizingMode = 'AUTO';
      const a = rule('Line', color, false);
      const t = figma.createText();
      t.name = 'Label';
      t.fontName = { family: 'Geist', style: 'Regular' };
      t.characters = 'or';
      t.setBoundVariable('fontSize', V('divider/label-font-size'));
      t.setBoundVariable('lineHeight', V('divider/label-line-height'));
      t.fills = [paint(V('divider/text/label'))];
      const b = rule('Line end', color, false);
      c.appendChild(a); c.appendChild(t); c.appendChild(b);
      a.layoutSizingHorizontal = 'FILL';
      b.layoutSizingHorizontal = 'FILL';
      labels.push({ c, t, b });
    } else {
      c.layoutMode = 'VERTICAL';
      c.resize(1, 40);
      c.primaryAxisSizingMode = 'FIXED';
      c.counterAxisSizingMode = 'AUTO';
      const a = rule('Line', color, true);
      c.appendChild(a);
      a.layoutSizingVertical = 'FILL';
    }
    page.appendChild(c);
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Divider';
set.description = '<baroni-divider>. Spec: packages/components/src/atoms/baroni-divider/component.json. role="separator" without a label; with a label the text is read and the lines are hidden. Vertical stretches to its row in code.';
const showProp = set.addComponentProperty('Show label', 'BOOLEAN', false);
const labelProp = set.addComponentProperty('Label', 'TEXT', 'or');
for (const { t, b } of labels) {
  t.componentPropertyReferences = { visible: showProp, characters: labelProp };
  b.componentPropertyReferences = { visible: showProp };
}
set.layoutMode = 'HORIZONTAL';
set.counterAxisAlignItems = 'CENTER';
set.itemSpacing = 48;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Example: a labeled divider between two sign-in options.
const ex = set.children.find((n) => n.name === 'Orientation=Horizontal, Strong=False').createInstance();
page.appendChild(ex);
ex.setProperties({ [showProp]: true });
ex.x = 0; ex.y = set.y + set.height + 48;

const title = figma.createText();
title.name = 'Divider';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Divider';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, example: ex.id };
