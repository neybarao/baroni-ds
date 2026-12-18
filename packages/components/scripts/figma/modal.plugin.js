// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Modal" page: the Modal component set (Size sm/md/lg = 400/560/720 px, the em widths at 16 px),
// bound to the modal/* variables, plus an example of the dialog over the backdrop.
// Properties: Heading, Body (text), Close (shows the close button), Footer (shows the actions).
// Requires the Button and Icon pages and the synced variables. Re-running rebuilds the page.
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

const pageNamed = async (name) => {
  const p = figma.root.children.find((x) => x.name === name);
  await p.loadAsync();
  return p;
};
const buttonSet = (await pageNamed('Button')).findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const glyphs = (await pageNamed('Icon')).children.find((n) => n.name === 'Glyphs');
const closeGlyph = glyphs.children.find((n) => n.name === 'Glyph/line/close');
const variant = (v, size, iconOnly = false) =>
  buttonSet.children.find((n) => n.name === `Variant=${v}, State=Default, Size=${size}, Icon only=${iconOnly ? 'True' : 'False'}`);
const elevation = (await figma.getLocalEffectStylesAsync()).find((s) => s.name === 'elevation/xl');
const buttonProp = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));

let page = figma.root.children.find((p) => p.name === 'Modal');
if (!page) { page = figma.createPage(); page.name = 'Modal'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const WIDTH = { sm: 400, md: 560, lg: 720 };
const pads = (n, v, sides = ['Left', 'Right', 'Top', 'Bottom']) => { for (const s of sides) n.setBoundVariable(`padding${s}`, v); };

const parts = new Map();
const build = (size) => {
  const c = figma.createComponent();
  c.name = `Size=${size}`;
  c.layoutMode = 'VERTICAL';
  c.resize(WIDTH[size], 100);
  c.primaryAxisSizingMode = 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.itemSpacing = 0;
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('modal/radius'));
  c.fills = [paint(V('modal/background/default'))];
  c.strokes = [paint(V('modal/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('modal/border-width'));
  c.clipsContent = true;

  // Header: heading + close button.
  const header = figma.createAutoLayout('HORIZONTAL', { name: 'Header' });
  header.fills = [];
  header.counterAxisAlignItems = 'MIN';
  header.setBoundVariable('itemSpacing', V('modal/footer-gap'));
  pads(header, V('modal/padding'), ['Left', 'Right', 'Top']);
  c.appendChild(header);
  header.layoutSizingHorizontal = 'FILL';
  const h = figma.createText();
  h.name = 'Heading';
  h.fontName = { family: 'Geist', style: 'SemiBold' };
  h.characters = 'Delete project?';
  h.setBoundVariable('fontSize', V('modal/heading-font-size'));
  h.setBoundVariable('lineHeight', V('modal/heading-line-height'));
  h.setBoundVariable('fontWeight', V('modal/heading-font-weight'));
  h.fills = [paint(V('modal/text/default'))];
  header.appendChild(h);
  h.layoutSizingHorizontal = 'FILL';
  const close = variant('Ghost', 'sm', true).createInstance();
  close.name = 'Close';
  header.appendChild(close);
  const glyphKey = buttonProp(close, 'Icon start glyph');
  if (glyphKey && closeGlyph) close.setProperties({ [glyphKey]: closeGlyph.id });
  // The icon-only variants do not follow the glyph property everywhere, so swap the nested icon too.
  const inner = close.findOne((n) => n.type === 'INSTANCE' && n.name === 'Icon start');
  if (inner && closeGlyph && inner.mainComponent !== closeGlyph) inner.swapComponent(closeGlyph);

  // Body.
  const body = figma.createAutoLayout('VERTICAL', { name: 'Body' });
  body.fills = [];
  pads(body, V('modal/padding'), ['Left', 'Right']);
  pads(body, V('modal/gap'), ['Top', 'Bottom']);
  c.appendChild(body);
  body.layoutSizingHorizontal = 'FILL';
  const t = figma.createText();
  t.name = 'Text';
  t.fontName = { family: 'Geist', style: 'Regular' };
  t.characters = "This removes the project and its files. You can't undo this.";
  t.setBoundVariable('fontSize', V('modal/font-size'));
  t.setBoundVariable('lineHeight', V('modal/line-height'));
  t.fills = [paint(V('modal/text/body'))];
  body.appendChild(t);
  t.textAutoResize = 'HEIGHT';
  t.layoutSizingHorizontal = 'FILL';

  // Footer: actions aligned to the end, primary last.
  const footer = figma.createAutoLayout('HORIZONTAL', { name: 'Footer' });
  footer.fills = [];
  footer.primaryAxisAlignItems = 'MAX';
  footer.setBoundVariable('itemSpacing', V('modal/footer-gap'));
  pads(footer, V('modal/padding'), ['Left', 'Right', 'Bottom']);
  c.appendChild(footer);
  footer.layoutSizingHorizontal = 'FILL';
  for (const [v, label] of [['Secondary', 'Cancel'], ['Primary', 'Delete']]) {
    const b = variant(v, 'md').createInstance();
    footer.appendChild(b);
    b.setProperties({ [buttonProp(b, 'Label')]: label });
  }
  parts.set(c.id, { h, t, close, footer });
  return c;
};

const comps = ['sm', 'md', 'lg'].map(build);
for (const c of comps) page.appendChild(c);
const set = figma.combineAsVariants(comps, page);
set.name = 'Modal';
set.layoutMode = 'HORIZONTAL';
set.counterAxisAlignItems = 'MIN';
set.itemSpacing = 40;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 40;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
const pHeading = set.addComponentProperty('Heading', 'TEXT', 'Delete project?');
const pBody = set.addComponentProperty('Body', 'TEXT', "This removes the project and its files. You can't undo this.");
const pClose = set.addComponentProperty('Close', 'BOOLEAN', true);
const pFooter = set.addComponentProperty('Footer', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.h.componentPropertyReferences = { characters: pHeading };
  r.t.componentPropertyReferences = { characters: pBody };
  r.close.componentPropertyReferences = { visible: pClose };
  r.footer.componentPropertyReferences = { visible: pFooter };
  if (elevation) await c.setEffectStyleIdAsync(elevation.id);
}
set.description = '<baroni-modal>. Spec: packages/components/src/organisms/baroni-modal/component.json. Docs: https://www.neybarao.com/baroni-ds/components/modal/. In code: native <dialog> with showModal(); Escape, the close button and a click on the backdrop close it; the body scrolls when tall; widths are 25/35/45em and always fit the screen minus modal/viewport-margin.';
set.x = 0; set.y = 120;

// Example: the md dialog centered over the backdrop on a 1024x640 screen.
const ex = figma.createFrame();
ex.name = 'Example: over the backdrop';
ex.resize(1024, 640);
ex.fills = [paint(V('color/background/canvas', 'Theme'))];
ex.cornerRadius = 16;
ex.clipsContent = true;
const scrim = figma.createRectangle();
scrim.name = 'Backdrop';
scrim.resize(1024, 640);
scrim.fills = [paint(V('modal/backdrop'))];
ex.appendChild(scrim);
const dlg = set.children.find((n) => n.name === 'Size=md').createInstance();
ex.appendChild(dlg);
dlg.x = Math.round((1024 - dlg.width) / 2);
dlg.y = Math.round((640 - dlg.height) / 2);
page.appendChild(ex);
ex.x = 0; ex.y = set.y + set.height + 80;

const title = figma.createText();
title.name = 'Modal';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Modal';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, example: ex.id, variants: set.children.length };
