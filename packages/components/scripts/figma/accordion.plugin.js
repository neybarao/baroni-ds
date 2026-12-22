// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Accordion" page: the Accordion item set (State = Default, Hover, Disabled × Open) bound to accordion/*
// variables, with Heading and Content properties, and an "Accordion" component stacking three items.
// Requires the Icon page (Glyph/line/chevron-down) and synced variables.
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

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const chevron = glyphs.children.find((n) => n.name === 'Glyph/line/chevron-down');

let page = figma.root.children.find((p) => p.name === 'Accordion');
if (!page) { page = figma.createPage(); page.name = 'Accordion'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const W = 480;
const parts = new Map();
const comps = [];
for (const state of ['Default', 'Hover', 'Disabled']) {
  for (const open of [false, true]) {
    const c = figma.createComponent();
    c.name = `State=${state}, Open=${open ? 'True' : 'False'}`;
    c.layoutMode = 'VERTICAL';
    c.resize(W, 48);
    c.primaryAxisSizingMode = 'AUTO';
    c.counterAxisSizingMode = 'FIXED';
    c.fills = [];
    c.strokes = [paint(V('accordion/border/default'))];
    c.strokeTopWeight = 0; c.strokeLeftWeight = 0; c.strokeRightWeight = 0;
    c.setBoundVariable('strokeBottomWeight', V('accordion/border-width'));
    c.strokeAlign = 'INSIDE';
    const trigger = figma.createAutoLayout('HORIZONTAL', { name: 'Trigger' });
    trigger.counterAxisAlignItems = 'CENTER';
    trigger.setBoundVariable('itemSpacing', V('accordion/trigger/gap'));
    trigger.setBoundVariable('paddingTop', V('accordion/trigger/padding-block'));
    trigger.setBoundVariable('paddingBottom', V('accordion/trigger/padding-block'));
    trigger.setBoundVariable('paddingLeft', V('accordion/trigger/padding-inline'));
    trigger.setBoundVariable('paddingRight', V('accordion/trigger/padding-inline'));
    trigger.setBoundVariable('minHeight', V('accordion/trigger/min-height'));
    for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) trigger.setBoundVariable(r, V('accordion/trigger/radius'));
    trigger.fills = state === 'Hover' ? [paint(V('accordion/trigger/background/hover'))] : [];
    const label = figma.createText();
    label.name = 'Heading';
    label.fontName = { family: 'Geist', style: 'Medium' };
    label.characters = 'Shipping';
    label.setBoundVariable('fontSize', V('accordion/trigger/font-size'));
    label.setBoundVariable('lineHeight', V('accordion/trigger/line-height'));
    label.setBoundVariable('fontWeight', V('accordion/trigger/font-weight'));
    label.fills = [paint(V(state === 'Disabled' ? 'accordion/trigger/text/disabled' : 'accordion/trigger/text/default'))];
    trigger.appendChild(label);
    label.layoutGrow = 1;
    const icon = chevron.createInstance();
    icon.name = 'Chevron';
    icon.rescale(20 / 24);
    tint(icon, V(state === 'Disabled' ? 'accordion/trigger/text/disabled' : 'accordion/trigger/icon/default'));
    if (open) icon.rotation = 180;
    trigger.appendChild(icon);
    c.appendChild(trigger);
    trigger.layoutSizingHorizontal = 'FILL';
    let body = null;
    if (open) {
      const panel = figma.createAutoLayout('VERTICAL', { name: 'Panel' });
      panel.fills = [];
      panel.setBoundVariable('paddingLeft', V('accordion/panel/padding-inline'));
      panel.setBoundVariable('paddingRight', V('accordion/panel/padding-inline'));
      panel.setBoundVariable('paddingBottom', V('accordion/panel/padding-block-end'));
      body = figma.createText();
      body.name = 'Content';
      body.fontName = { family: 'Geist', style: 'Regular' };
      body.characters = 'Orders ship in 2 business days. You get a tracking link by email.';
      body.setBoundVariable('fontSize', V('accordion/panel/font-size'));
      body.setBoundVariable('lineHeight', V('accordion/panel/line-height'));
      body.fills = [paint(V('accordion/panel/text/default'))];
      panel.appendChild(body);
      c.appendChild(panel);
      panel.layoutSizingHorizontal = 'FILL';
      body.layoutSizingHorizontal = 'FILL';
      body.textAutoResize = 'HEIGHT';
    }
    page.appendChild(c);
    parts.set(c.id, { label, body });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Accordion item';
set.description = '<baroni-accordion-item>. Spec: packages/components/src/atoms/baroni-accordion-item/component.json. Docs: https://www.neybarao.com/baroni-ds/components/accordion/. Heading button + content region; focus ring as in other controls.';
const pH = set.addComponentProperty('Heading', 'TEXT', 'Shipping');
const pC = set.addComponentProperty('Content', 'TEXT', 'Orders ship in 2 business days. You get a tracking link by email.');
for (const c of set.children) {
  const r = parts.get(c.id);
  r.label.componentPropertyReferences = { characters: pH };
  if (r.body) r.body.componentPropertyReferences = { characters: pC };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 32;
set.counterAxisSpacing = 32;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.resize(64 + 2 * W + 32, set.height);
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Accordion: three items under a top divider.
const variant = (state, open) => set.children.find((n) => n.name === `State=${state}, Open=${open ? 'True' : 'False'}`);
const acc = figma.createComponent();
acc.name = 'Accordion';
acc.description = '<baroni-accordion>. Spec: packages/components/src/molecules/baroni-accordion/component.json. Stack of Accordion item instances; exclusive (one open) is a code option.';
acc.layoutMode = 'VERTICAL';
acc.resize(W, 100);
acc.primaryAxisSizingMode = 'AUTO';
acc.counterAxisSizingMode = 'FIXED';
acc.fills = [paint(V('color/background/canvas', 'Theme'))];
acc.strokes = [paint(V('accordion/border/default'))];
acc.strokeBottomWeight = 0; acc.strokeLeftWeight = 0; acc.strokeRightWeight = 0;
acc.setBoundVariable('strokeTopWeight', V('accordion/border-width'));
acc.strokeAlign = 'INSIDE';
for (const [h, open] of [['Shipping', true], ['Returns', false], ['Warranty', false]]) {
  const i = variant('Default', open).createInstance();
  i.setProperties({ [pH]: h });
  acc.appendChild(i);
  i.layoutSizingHorizontal = 'FILL';
}
page.appendChild(acc);
acc.x = 0; acc.y = set.y + set.height + 80;

const title = figma.createText();
title.name = 'Accordion';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Accordion';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, accordion: acc.id };
