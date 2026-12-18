// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Alert" page: one component set with Variant (5) = 5 variants, 400px wide, every fill,
// stroke, text, padding, gap and radius bound to the alert/* variables, so theme modes apply.
// Properties: Heading, Show heading, Message, Dismissible, Show actions. Re-running rebuilds the set.
// Requires the Icon page, the Button page and the synced variables.
const VARIANTS = ['neutral', 'info', 'success', 'warning', 'danger'];
const ICON = { neutral: 'info', info: 'info', success: 'check-circle', warning: 'warning', danger: 'error' };
const COPY = {
  neutral: ['Scheduled maintenance', 'The dashboard will be read-only on Sunday from 2:00 to 3:00.'],
  info: ['New version available', 'Reload the page to get the latest features.'],
  success: ['Payment received', 'We sent the receipt to your email.'],
  warning: ['Trial ends in 3 days', 'Add a payment method to keep your projects.'],
  danger: ['Payment failed', 'Your card was declined. Try another card.'],
};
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
const tint = (node, v) => { for (const n of node.findAll((n) => n.type === 'VECTOR')) { if (n.strokes.length) n.strokes = [paint(v)]; if (n.fills.length) n.fills = [paint(v)]; } };
await figma.loadFontAsync({ family: 'Geist', style: 'Regular' });
await figma.loadFontAsync({ family: 'Geist', style: 'SemiBold' });

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const glyph = (name) => glyphs.children.find((n) => n.name === `Glyph/line/${name}`) || glyphs.children.find((n) => n.name === 'Glyph/line/info');
const buttonPage = figma.root.children.find((p) => p.name === 'Button');
await buttonPage.loadAsync();
const buttonSet = buttonPage.findOne((n) => n.type === 'COMPONENT_SET' && n.name === 'Button');
const btn = (variant) => buttonSet.children.find((n) => n.name.includes(`Variant=${variant}`) && n.name.includes('State=Default') && n.name.includes('Size=sm') && !n.name.includes('Icon only=True'));

let page = figma.root.children.find((p) => p.name === 'Alert');
if (!page) { page = figma.createPage(); page.name = 'Alert'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const text = (name, chars, color, style) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V('alert/font-size'));
  t.setBoundVariable('lineHeight', V('alert/line-height'));
  if (style === 'SemiBold') t.setBoundVariable('fontWeight', V('alert/title-font-weight'));
  t.fills = [paint(color)];
  return t;
};

const variants = VARIANTS.map((variant) => {
  const fg = V(`alert/${variant}/text/default`);
  const c = figma.createComponent();
  c.name = `Variant=${cap(variant)}`;
  c.layoutMode = 'HORIZONTAL';
  c.primaryAxisSizingMode = 'FIXED';
  c.counterAxisSizingMode = 'AUTO';
  c.resize(400, 80);
  c.setBoundVariable('itemSpacing', V('alert/gap'));
  for (const p of ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom']) c.setBoundVariable(p, V('alert/padding'));
  for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, V('alert/radius'));
  c.fills = [paint(V(`alert/${variant}/background/default`))];
  c.strokes = [paint(V(`alert/${variant}/border/default`))];
  c.strokeAlign = 'INSIDE';
  c.setBoundVariable('strokeWeight', V('alert/border-width'));

  const icon = glyph(ICON[variant]).createInstance();
  icon.name = 'Icon';
  icon.rescale(20 / 24);
  tint(icon, V(`alert/${variant}/icon/default`));
  c.appendChild(icon);

  const content = figma.createAutoLayout('VERTICAL', { name: 'Content' });
  content.setBoundVariable('itemSpacing', V('alert/content-gap'));
  content.fills = [];
  c.appendChild(content);
  content.layoutSizingHorizontal = 'FILL';
  const heading = text('Heading', COPY[variant][0], fg, 'SemiBold');
  const message = text('Message', COPY[variant][1], fg, 'Regular');
  for (const t of [heading, message]) { content.appendChild(t); t.layoutSizingHorizontal = 'FILL'; t.textAutoResize = 'HEIGHT'; }
  const actions = figma.createAutoLayout('HORIZONTAL', { name: 'Actions' });
  actions.setBoundVariable('itemSpacing', V('alert/content-gap'));
  actions.setBoundVariable('paddingTop', V('alert/content-gap'));
  actions.fills = [];
  actions.appendChild(btn('Secondary').createInstance());
  actions.appendChild(btn('Ghost').createInstance());
  actions.visible = false;
  content.appendChild(actions);

  const close = figma.createAutoLayout('HORIZONTAL', { name: 'Close' });
  close.resize(32, 32);
  close.primaryAxisSizingMode = 'FIXED'; close.counterAxisSizingMode = 'FIXED';
  close.primaryAxisAlignItems = 'CENTER'; close.counterAxisAlignItems = 'CENTER';
  close.fills = [];
  close.cornerRadius = 8;
  const x = glyph('close').createInstance();
  x.name = 'Close icon';
  x.rescale(16 / 24);
  tint(x, V('button/ghost/text/default'));
  close.appendChild(x);
  close.visible = false;
  c.appendChild(close);
  close.layoutPositioning = 'AUTO';
  page.appendChild(c);
  return c;
});

const set = figma.combineAsVariants(variants, page);
set.name = 'Alert';
set.description = '<baroni-alert>. Spec: packages/components/src/molecules/baroni-alert/component.json. Docs: https://www.neybarao.com/baroni-ds/components/alert/. Bound to alert/* variables; theme modes apply.';
const pHeading = set.addComponentProperty('Heading', 'TEXT', 'Heading');
const pShowHeading = set.addComponentProperty('Show heading', 'BOOLEAN', true);
const pMessage = set.addComponentProperty('Message', 'TEXT', 'Message');
const pDismiss = set.addComponentProperty('Dismissible', 'BOOLEAN', false);
const pActions = set.addComponentProperty('Show actions', 'BOOLEAN', false);
for (const v of set.children) {
  v.findOne((n) => n.name === 'Heading').componentPropertyReferences = { characters: pHeading, visible: pShowHeading };
  v.findOne((n) => n.name === 'Message').componentPropertyReferences = { characters: pMessage };
  v.findOne((n) => n.name === 'Close').componentPropertyReferences = { visible: pDismiss };
  v.findOne((n) => n.name === 'Actions').componentPropertyReferences = { visible: pActions };
}
let y = 32;
for (const v of set.children) { v.x = 32; v.y = y; y += v.height + 24; }
set.resize(464, y + 8);
set.x = 0; set.y = 120;
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;

const title = figma.createText();
title.name = 'Alert';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Alert';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length };
