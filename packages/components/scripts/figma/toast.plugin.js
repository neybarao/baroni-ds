// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Toast" page: the Toast component set (Variant = Neutral, Info, Success, Warning, Danger) bound to
// the toast/* variables, plus a stack in the bottom-end corner of a screen as an example (the region is code only).
// Properties: Heading, Show heading, Message, Show action. Requires the Button and Icon pages and the synced variables.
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
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });

const pageNamed = async (name) => {
  const p = figma.root.children.find((x) => x.name === name);
  await p.loadAsync();
  return p;
};
const buttonSet = (await pageNamed('Button')).findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const glyphs = (await pageNamed('Icon')).children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/info');
const variant = (v, size, iconOnly = false) =>
  buttonSet.children.find((n) => n.name === `Variant=${v}, State=Default, Size=${size}, Icon only=${iconOnly ? 'True' : 'False'}`);
const buttonProp = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/lg');

let page = figma.root.children.find((p) => p.name === 'Toast');
if (!page) { page = figma.createPage(); page.name = 'Toast'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const VARIANTS = ['neutral', 'info', 'success', 'warning', 'danger'];
const ICON = { neutral: 'info', info: 'info', success: 'check-circle', warning: 'warning', danger: 'error' };
const COPY = {
  neutral: ['Link copied', 'Paste it anywhere.'],
  info: ['New version', 'Reload to update.'],
  success: ['Changes saved', 'Your profile is up to date.'],
  warning: ['You are offline', 'Changes will sync later.'],
  danger: ['Upload failed', 'Could not upload the file.'],
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const text = (name, chars, color, style) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V('toast/font-size'));
  t.setBoundVariable('lineHeight', V('toast/line-height'));
  if (style === 'SemiBold') t.setBoundVariable('fontWeight', V('toast/heading-font-weight'));
  t.fills = [paint(color)];
  return t;
};

const parts = new Map();
const comps = VARIANTS.map((v) => {
  const c = figma.createComponent();
  c.name = `Variant=${cap(v)}`;
  c.layoutMode = 'HORIZONTAL';
  c.resize(384, 80);
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.setBoundVariable('itemSpacing', V('toast/gap'));
  for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('toast/padding'));
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('toast/radius'));
  c.fills = [paint(V('toast/background/default'))];
  c.strokes = [paint(V('toast/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('toast/border-width'));

  const icon = glyph(ICON[v]).createInstance();
  icon.name = 'Icon';
  icon.rescale(20 / 24);
  tint(icon, V(`toast/icon/${v}`));
  c.appendChild(icon);

  const content = figma.createAutoLayout('VERTICAL', { name: 'Content' });
  content.setBoundVariable('itemSpacing', V('toast/content-gap'));
  content.fills = [];
  c.appendChild(content);
  content.layoutSizingHorizontal = 'FILL';
  const heading = text('Heading', COPY[v][0], V('toast/text/default'), 'SemiBold');
  const message = text('Message', COPY[v][1], V('toast/text/message'), 'Regular');
  for (const t of [heading, message]) { content.appendChild(t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  const action = figma.createAutoLayout('HORIZONTAL', { name: 'Action' });
  action.setBoundVariable('paddingTop', V('toast/content-gap'));
  action.fills = [];
  const undo = variant('Secondary', 'sm').createInstance();
  action.appendChild(undo);
  undo.setProperties({ [buttonProp(undo, 'Label')]: 'Undo' });
  action.visible = false;
  content.appendChild(action);

  const close = variant('Ghost', 'sm', true).createInstance();
  close.name = 'Close';
  c.appendChild(close);
  const inner = close.findOne((n) => n.type === 'INSTANCE' && n.name === 'Icon start');
  if (inner) inner.swapComponent(glyph('close'));
  page.appendChild(c);
  parts.set(c.id, { heading, message, action });
  return c;
});

const set = figma.combineAsVariants(comps, page);
set.name = 'Toast';
set.description = '<baroni-toast> in <baroni-toast-region>. Spec: packages/components/src/molecules/baroni-toast/component.json. Docs: https://www.neybarao.com/baroni-ds/components/toast/. In code: closes after 5 s (pauses on hover and focus), never by itself with an action; the region stacks toasts in a screen corner, max 24em wide.';
const pHeading = set.addComponentProperty('Heading', 'TEXT', 'Changes saved');
const pShowHeading = set.addComponentProperty('Show heading', 'BOOLEAN', true);
const pMessage = set.addComponentProperty('Message', 'TEXT', 'Your profile is up to date.');
const pAction = set.addComponentProperty('Show action', 'BOOLEAN', false);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.heading.componentPropertyReferences = { characters: pHeading, visible: pShowHeading };
  r.message.componentPropertyReferences = { characters: pMessage };
  r.action.componentPropertyReferences = { visible: pAction };
  if (elevation) await c.setEffectStyleIdAsync(elevation.id);
}
set.layoutMode = 'VERTICAL';
set.itemSpacing = 24;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Example: two toasts stacked in the bottom-end corner of a 1024x640 screen.
const ex = figma.createFrame();
ex.name = 'Example: region bottom-end';
ex.resize(1024, 640);
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
ex.clipsContent = true;
const stack = figma.createAutoLayout('VERTICAL', { name: 'Region' });
stack.fills = [];
stack.setBoundVariable('itemSpacing', V('toast/stack-gap'));
ex.appendChild(stack);
const first = set.children.find((n) => n.name === 'Variant=Neutral').createInstance();
first.setProperties({ [Object.keys(first.componentProperties).find((k) => k.startsWith('Show action'))]: true, [Object.keys(first.componentProperties).find((k) => k.startsWith('Heading'))]: 'Message archived', [Object.keys(first.componentProperties).find((k) => k.startsWith('Message'))]: 'You can find it in Archive.' });
const second = set.children.find((n) => n.name === 'Variant=Success').createInstance();
stack.appendChild(first);
stack.appendChild(second);
stack.x = 1024 - 16 - stack.width;
stack.y = 640 - 16 - stack.height;
page.appendChild(ex);
ex.x = set.width + 80; ex.y = 120;

const title = figma.createText();
title.name = 'Toast';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Toast';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, example: ex.id, variants: set.children.length };
