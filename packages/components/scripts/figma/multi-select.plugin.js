// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Adds the "Multi-select" set to the Combobox page (run after combobox.plugin.js, which rebuilds that page):
// State (Default, Focus, Filled, Disabled, Error) at size md, the field bound to input/* and multi-select/*, chosen
// options as Tag instances (Brand, sm, Removable). Label property. Re-running replaces only the Multi-select set.
// Requires the Tag page, the Icon page (chevron-down) and synced variables.
const STATES = ['Default', 'Focus', 'Filled', 'Disabled', 'Error'];
const WIDTH = 320;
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
for (const style of ['Regular', 'Medium']) await figma.loadFontAsync({ family: 'Geist', style });

const tagPage = figma.root.children.find((p) => p.name === 'Tag');
await tagPage.loadAsync();
const tagSet = tagPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Tag');
const pTag = Object.keys(tagSet.componentPropertyDefinitions).find((k) => k.startsWith('Label'));
const tagComp = (dis) => tagSet.children.find((n) => n.name === `Variant=Brand, Size=sm, State=${dis ? 'Disabled' : 'Default'}, Removable=True`);
const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const chevron = iconPage.children.find((n) => n.name === 'Glyphs').children.find((n) => n.name === 'Glyph/line/chevron-down');

const page = figma.root.children.find((p) => p.name === 'Combobox');
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter((n) => n.name === 'Multi-select')) n.remove();
const bottom = Math.max(...page.children.map((n) => n.y + n.height));

const text = (name, chars, weight, color, size, lh) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style: weight };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(V(color))];
  return t;
};
const variants = [];
for (const state of STATES) {
  const dis = state === 'Disabled';
  const c = figma.createComponent();
  c.name = `State=${state}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH, 80);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.setBoundVariable('itemSpacing', V('input/field-gap'));
  c.fills = [];
  c.clipsContent = false;
  c.appendChild(text('Label', 'Skills', 'Medium', 'input/color/label', 'input/label-font-size', 'input/label-line-height'));
  const box = figma.createFrame();
  box.name = 'Field';
  box.layoutMode = 'HORIZONTAL';
  box.layoutWrap = 'WRAP';
  box.counterAxisAlignItems = 'CENTER';
  box.resize(WIDTH, 40);
  box.primaryAxisSizingMode = 'FIXED';
  box.counterAxisSizingMode = 'AUTO';
  box.minHeight = 40;
  box.setBoundVariable('minHeight', V('input/height/md'));
  box.setBoundVariable('itemSpacing', V('multi-select/gap'));
  box.setBoundVariable('counterAxisSpacing', V('multi-select/gap'));
  for (const p of ['paddingTop', 'paddingBottom', 'paddingLeft']) box.setBoundVariable(p, V('multi-select/padding-block'));
  box.setBoundVariable('paddingRight', V('input/padding-inline/md'));
  radius(box, 'input/radius');
  box.fills = [paint(V(dis ? 'input/color/background-disabled' : 'input/color/background'))];
  box.strokes = [paint(V(state === 'Error' ? 'input/color/border-invalid' : state === 'Focus' ? 'input/color/border-focus' : 'input/color/border'))];
  box.strokeAlign = 'INSIDE';
  box.setBoundVariable('strokeWeight', V('input/border-width'));
  box.clipsContent = false;
  c.appendChild(box);
  box.layoutSizingHorizontal = 'FILL';
  if (state === 'Focus') {
    const ring = figma.createRectangle();
    ring.name = 'Focus ring';
    box.appendChild(ring);
    ring.layoutPositioning = 'ABSOLUTE';
    ring.x = -2; ring.y = -2; ring.resize(box.width + 4, box.height + 4);
    ring.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
    ring.fills = [];
    ring.strokes = [paint(V('focus-ring/color'))];
    ring.strokeAlign = 'OUTSIDE';
    ring.setBoundVariable('strokeWeight', V('focus-ring/width'));
    ring.cornerRadius = 10;
  }
  const chosen = state === 'Default' ? [] : state === 'Focus' ? ['Design systems'] : ['Design systems', 'Research', 'Typography'];
  for (const label of chosen) {
    const t = tagComp(dis).createInstance();
    t.setProperties({ [pTag]: label });
    box.appendChild(t);
  }
  const input = text('Input', chosen.length ? (state === 'Focus' ? 'mo' : '') : 'Search skills', 'Regular', chosen.length ? 'input/color/text' : 'input/color/placeholder', 'input/font-size/md', 'input/line-height/md');
  input.name = 'Input';
  box.appendChild(input);
  input.layoutGrow = 1;
  if (!input.characters) input.visible = false;
  const chev = chevron.createInstance();
  chev.name = 'Chevron';
  chev.rescale(20 / 24);
  for (const n of chev.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(V(dis ? 'input/color/text-disabled' : 'input/color/icon'))]; if (n.fills.length) n.fills = [paint(V(dis ? 'input/color/text-disabled' : 'input/color/icon'))]; }
  box.appendChild(chev);
  if (state === 'Error') c.appendChild(text('Error', 'Choose at least one reviewer.', 'Regular', 'input/color/error', 'input/help-font-size', 'input/help-line-height'));
  page.appendChild(c);
  variants.push(c);
}
const set = figma.combineAsVariants(variants, page);
set.name = 'Multi-select';
set.description = '<baroni-multi-select>. Spec: packages/components/src/molecules/baroni-multi-select/component.json. Docs: https://www.neybarao.com/baroni-ds/components/multi-select/. Chosen options are removable brand tags (sm) that wrap inside the field; the list (Combobox option) stays open while choosing.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Skills');
for (const v of set.children) v.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: pLabel };
let x = 32;
for (const state of STATES) { const v = set.children.find((n) => n.name === `State=${state}`); v.x = x; v.y = 32; x += WIDTH + 40; }
set.resize(32 + STATES.length * (WIDTH + 40), 32 + Math.max(...set.children.map((n) => n.height)) + 32);
set.x = 0; set.y = bottom + 80;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
await set.screenshot({ scale: 0.6 });
return { page: page.id, set: set.id, variants: set.children.length };
