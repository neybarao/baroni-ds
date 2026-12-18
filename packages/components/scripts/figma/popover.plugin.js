// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Popover" page: the Popover panel component (placement and flipping happen in code),
// bound to the popover/* variables, plus an example under a button with checkboxes inside.
// Property: Content (placeholder text in the Content frame). Re-running rebuilds the page.
// Requires the Button and Checkbox pages and the synced variables.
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

const setOn = async (pageName, setName) => {
  const p = figma.root.children.find((x) => x.name === pageName);
  await p.loadAsync();
  return p.findOne((n) => n.type === 'COMPONENT_SET' && n.name === setName);
};
const buttonSet = await setOn('Button', 'Button');
const checkboxSet = await setOn('Checkbox', 'Checkbox');
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/md');

let page = figma.root.children.find((p) => p.name === 'Popover');
if (!page) { page = figma.createPage(); page.name = 'Popover'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const c = figma.createComponent();
c.name = 'Popover';
c.layoutMode = 'VERTICAL';
c.primaryAxisSizingMode = 'AUTO';
c.counterAxisSizingMode = 'AUTO';
for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('popover/padding'));
for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('popover/radius'));
c.fills = [paint(V('popover/background/default'))];
c.strokes = [paint(V('popover/border/default'))];
c.strokeAlign = 'INSIDE';
c.setBoundVariable('strokeWeight', V('popover/border-width'));
if (elevation) await c.setEffectStyleIdAsync(elevation.id);
const content = figma.createAutoLayout('VERTICAL', { name: 'Content' });
content.fills = [];
const t = figma.createText();
t.name = 'Text';
t.fontName = { family: 'Geist', style: 'Regular' };
t.characters = 'Popover content';
t.setBoundVariable('fontSize', V('popover/font-size'));
t.setBoundVariable('lineHeight', V('popover/line-height'));
t.fills = [paint(V('popover/text/default'))];
content.appendChild(t);
c.appendChild(content);
page.appendChild(c);
const pContent = c.addComponentProperty('Content', 'TEXT', 'Popover content');
t.componentPropertyReferences = { characters: pContent };
c.description = '<baroni-popover>. Spec: packages/components/src/atoms/baroni-popover/component.json. Docs: https://www.neybarao.com/baroni-ds/components/popover/. The panel only: in code it opens on click, sits popover/offset away from its trigger, flips when there is no room, and closes on Escape or a click outside.';
c.x = 0; c.y = 120;

// Example: Filters button with the panel under it (bottom-start), checkboxes inside.
const ex = figma.createAutoLayout('VERTICAL', { name: 'Example: bottom-start' });
ex.setBoundVariable('itemSpacing', V('popover/offset'));
ex.paddingLeft = ex.paddingRight = ex.paddingTop = ex.paddingBottom = 32;
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
const btn = buttonSet.children.find((n) => n.name.includes('Variant=Secondary') && n.name.includes('State=Default') && n.name.includes('Size=md') && !n.name.includes('Icon only=True'));
const b = btn.createInstance();
ex.appendChild(b);
const panel = c.createInstance();
ex.appendChild(panel);
// Instances cannot take new children, so the example detaches its panel (still bound to the variables).
const frame = panel.detachInstance();
frame.name = 'Popover (example content)';
const inner = frame.findOne((n) => n.name === 'Content');
for (const n of [...inner.children]) n.remove();
inner.setBoundVariable('itemSpacing', V('space/sm', 'Semantic'));
const box = (state) => checkboxSet.children.find((n) => n.name === `State=${state}, Interaction=Default, Size=md`);
for (const [s, label] of [['Checked', 'Only open issues'], ['Unchecked', 'Assigned to me'], ['Unchecked', 'Has a pull request']]) {
  const i = box(s).createInstance();
  inner.appendChild(i);
  const lbl = i.findOne((n) => n.name === 'Label' && n.type === 'TEXT');
  if (lbl) lbl.characters = label;
}
page.appendChild(ex);
ex.x = 260; ex.y = 120;

const title = figma.createText();
title.name = 'Popover';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Popover';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, component: c.id, example: ex.id };
