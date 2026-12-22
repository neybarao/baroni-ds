// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Drawer" page: the Drawer component set (Placement End, Start = 400 px wide side panels at full height;
// Bottom = sheet with rounded top corners), bound to the modal/* variables (baroni-drawer shares them, D77),
// plus examples over the backdrop. Properties: Heading, Body, Close, Footer.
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

let page = figma.root.children.find((p) => p.name === 'Drawer');
if (!page) { page = figma.createPage(); page.name = 'Drawer'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const SCREEN = { w: 1024, h: 640 };
const pads = (n, v, sides = ['Left', 'Right', 'Top', 'Bottom']) => { for (const s of sides) n.setBoundVariable(`padding${s}`, v); };
const parts = new Map();
const build = (placement) => {
  const side = placement !== 'Bottom';
  const c = figma.createComponent();
  c.name = `Placement=${placement}`;
  c.layoutMode = 'VERTICAL';
  c.resize(side ? 400 : SCREEN.w, side ? SCREEN.h : 100);
  c.primaryAxisSizingMode = side ? 'FIXED' : 'AUTO';
  c.counterAxisSizingMode = 'FIXED';
  c.itemSpacing = 0;
  c.fills = [paint(V('modal/background/default'))];
  c.strokes = [paint(V('modal/border/default'))];
  c.strokeAlign = 'INSIDE';
  c.strokeTopWeight = 0; c.strokeBottomWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0;
  const edge = placement === 'End' ? 'strokeLeftWeight' : placement === 'Start' ? 'strokeRightWeight' : 'strokeTopWeight';
  c.setBoundVariable(edge, V('modal/border-width'));
  if (!side) for (const r of ['topLeftRadius', 'topRightRadius']) c.setBoundVariable(r, V('modal/radius'));
  c.clipsContent = true;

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
  h.characters = side ? 'Filters' : 'Share';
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
  const inner = close.findOne((n) => n.type === 'INSTANCE' && n.name === 'Icon start');
  if (inner && closeGlyph && inner.mainComponent !== closeGlyph) inner.swapComponent(closeGlyph);

  const body = figma.createAutoLayout('VERTICAL', { name: 'Body' });
  body.fills = [];
  pads(body, V('modal/padding'), ['Left', 'Right']);
  pads(body, V('modal/gap'), ['Top', 'Bottom']);
  c.appendChild(body);
  body.layoutSizingHorizontal = 'FILL';
  if (side) body.layoutSizingVertical = 'FILL';
  const t = figma.createText();
  t.name = 'Text';
  t.fontName = { family: 'Geist', style: 'Regular' };
  t.characters = side ? 'Drawer content: filters, details or navigation. Replace it in a detached copy.' : 'Copy the link or send it to people.';
  t.setBoundVariable('fontSize', V('modal/font-size'));
  t.setBoundVariable('lineHeight', V('modal/line-height'));
  t.fills = [paint(V('modal/text/body'))];
  body.appendChild(t);
  t.textAutoResize = 'HEIGHT';
  t.layoutSizingHorizontal = 'FILL';

  const footer = figma.createAutoLayout('HORIZONTAL', { name: 'Footer' });
  footer.fills = [];
  footer.primaryAxisAlignItems = 'MAX';
  footer.setBoundVariable('itemSpacing', V('modal/footer-gap'));
  pads(footer, V('modal/padding'), ['Left', 'Right', 'Bottom']);
  c.appendChild(footer);
  footer.layoutSizingHorizontal = 'FILL';
  for (const [v, label] of side ? [['Secondary', 'Reset'], ['Primary', 'Apply']] : [['Primary', 'Copy link']]) {
    const b = variant(v, 'md').createInstance();
    footer.appendChild(b);
    b.setProperties({ [buttonProp(b, 'Label')]: label });
  }
  parts.set(c.id, { h, t, close, footer });
  return c;
};

const comps = ['End', 'Start', 'Bottom'].map(build);
for (const c of comps) page.appendChild(c);
const set = figma.combineAsVariants(comps, page);
set.name = 'Drawer';
set.layoutMode = 'HORIZONTAL';
set.counterAxisAlignItems = 'MIN';
set.itemSpacing = 40;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 40;
set.primaryAxisSizingMode = 'AUTO';
set.counterAxisSizingMode = 'AUTO';
const pHeading = set.addComponentProperty('Heading', 'TEXT', 'Filters');
const pBody = set.addComponentProperty('Body', 'TEXT', 'Drawer content');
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
set.description = '<baroni-drawer>. Spec: packages/components/src/organisms/baroni-drawer/component.json. Docs: https://www.neybarao.com/baroni-ds/components/drawer/. Same behavior as Modal; End/Start follow the writing direction. Side widths 20/25/35em (400 px = md at 16 px); bottom sheet heights 40/60/90% of the screen.';
set.x = 0; set.y = 120;

const example = (placement, x) => {
  const ex = figma.createFrame();
  ex.name = `Example: ${placement} over the backdrop`;
  ex.resize(SCREEN.w, SCREEN.h);
  ex.fills = [paint(V('color/background/canvas', 'Theme'))];
  ex.cornerRadius = 16;
  ex.clipsContent = true;
  const scrim = figma.createRectangle();
  scrim.name = 'Backdrop';
  scrim.resize(SCREEN.w, SCREEN.h);
  scrim.fills = [paint(V('modal/backdrop'))];
  ex.appendChild(scrim);
  const d = set.children.find((n) => n.name === `Placement=${placement}`).createInstance();
  ex.appendChild(d);
  d.x = placement === 'End' ? SCREEN.w - d.width : 0;
  d.y = SCREEN.h - d.height;
  page.appendChild(ex);
  ex.x = x; ex.y = set.y + set.height + 80;
  return ex;
};
const e1 = example('End', 0);
const e2 = example('Bottom', SCREEN.w + 80);

const title = figma.createText();
title.name = 'Drawer';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Drawer';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, examples: [e1.id, e2.id], variants: set.children.length };
