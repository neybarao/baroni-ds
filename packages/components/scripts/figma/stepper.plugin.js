// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the "Stepper" page: the Step set (State = Upcoming, Current, Complete, Error × Orientation = Horizontal, Vertical)
// bound to the stepper/* variables, with Label, Description and Connector properties, and horizontal and vertical
// Stepper examples made of Step instances. Requires the synced variables. Re-running rebuilds the page.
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

let page = figma.root.children.find((p) => p.name === 'Stepper');
if (!page) { page = figma.createPage(); page.name = 'Stepper'; }
await figma.setCurrentPageAsync(page);
for (const n of [...page.children]) n.remove();

const KEY = { Upcoming: 'upcoming', Current: 'current', Complete: 'complete', Error: 'error' };
// Same marks as the component's inline SVG (16 × 16 box).
const MARK = { Complete: 'M 3.5 8.5 L 6.5 11.5 L 12.5 4.5', Error: 'M 8 3.5 L 8 9' };

const text = (name, chars, style, size, lh, color) => {
  const t = figma.createText();
  t.name = name;
  t.fontName = { family: 'Geist', style };
  t.characters = chars;
  t.setBoundVariable('fontSize', V(size));
  t.setBoundVariable('lineHeight', V(lh));
  t.fills = [paint(color)];
  return t;
};

const indicator = (state) => {
  const k = KEY[state];
  const ind = figma.createAutoLayout('HORIZONTAL', { name: 'Indicator' });
  ind.primaryAxisAlignItems = 'CENTER';
  ind.counterAxisAlignItems = 'CENTER';
  ind.primaryAxisSizingMode = 'FIXED';
  ind.counterAxisSizingMode = 'FIXED';
  ind.resize(32, 32);
  ind.setBoundVariable('width', V('stepper/indicator-size'));
  ind.setBoundVariable('height', V('stepper/indicator-size'));
  ind.cornerRadius = 999;
  ind.fills = [paint(V(`stepper/background/indicator-${k}`))];
  ind.strokes = [paint(V(`stepper/border/indicator-${k}`))];
  ind.strokeAlign = 'INSIDE';
  ind.setBoundVariable('strokeWeight', V('stepper/indicator-border-width'));
  const color = V(`stepper/text/indicator-${k}`);
  if (MARK[state]) {
    const box = figma.createFrame();
    box.name = state === 'Complete' ? 'Check' : 'Exclamation';
    box.resize(16, 16);
    box.fills = [];
    box.setBoundVariable('width', V('stepper/icon-size'));
    box.setBoundVariable('height', V('stepper/icon-size'));
    const vec = figma.createVector();
    vec.vectorPaths = [{ windingRule: 'NONE', data: MARK[state] }];
    vec.strokes = [paint(color)];
    vec.strokeWeight = 2;
    vec.strokeCap = 'ROUND';
    vec.strokeJoin = 'ROUND';
    vec.fills = [];
    box.appendChild(vec);
    if (state === 'Error') {
      const dot = figma.createEllipse();
      dot.resize(2.5, 2.5);
      dot.x = 6.75; dot.y = 11.25;
      dot.fills = [paint(color)];
      box.appendChild(dot);
      vec.x = 7; vec.y = 3.5;
    } else { vec.x = 3.5; vec.y = 4.5; }
    ind.appendChild(box);
  } else {
    const n = text('Number', state === 'Current' ? '2' : '3', 'Medium', 'stepper/font-size', 'stepper/line-height', color);
    n.setBoundVariable('fontWeight', V('stepper/font-weight'));
    ind.appendChild(n);
  }
  return ind;
};

const textBlock = (state, vertical) => {
  const box = figma.createAutoLayout('VERTICAL', { name: 'Text' });
  box.fills = [];
  box.setBoundVariable('itemSpacing', V('stepper/text-gap'));
  box.paddingTop = 4; // centers the first label line on the 32px indicator
  if (vertical) box.setBoundVariable('paddingBottom', V('stepper/vertical-step-gap'));
  const color = V(state === 'Upcoming' ? 'stepper/text/upcoming' : state === 'Error' ? 'stepper/text/error' : 'stepper/text/label');
  const label = text('Label', 'Shipping', 'Medium', 'stepper/font-size', 'stepper/line-height', color);
  label.setBoundVariable('fontWeight', V('stepper/font-weight'));
  const desc = text('Description', 'Where to send it', 'Regular', 'stepper/description-font-size', 'stepper/description-line-height', V('stepper/text/description'));
  box.appendChild(label);
  box.appendChild(desc);
  return { box, label, desc };
};

const parts = new Map();
const comps = [];
for (const orientation of ['Horizontal', 'Vertical']) {
  for (const state of Object.keys(KEY)) {
    const vertical = orientation === 'Vertical';
    const c = figma.createComponent();
    c.name = `State=${state}, Orientation=${orientation}`;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisSizingMode = vertical ? 'AUTO' : 'FIXED';
    c.counterAxisSizingMode = 'AUTO';
    c.counterAxisAlignItems = 'MIN';
    c.setBoundVariable('itemSpacing', V('stepper/gap'));
    c.fills = [];
    const lineColor = V(state === 'Complete' ? 'stepper/border/connector-complete' : 'stepper/border/connector');
    const line = figma.createRectangle();
    line.name = 'Connector';
    line.fills = [paint(lineColor)];
    const { box, label, desc } = textBlock(state, vertical);
    if (vertical) {
      const rail = figma.createAutoLayout('VERTICAL', { name: 'Rail' });
      rail.fills = [];
      rail.counterAxisAlignItems = 'CENTER';
      rail.setBoundVariable('itemSpacing', V('stepper/gap'));
      rail.paddingBottom = 4;
      rail.appendChild(indicator(state));
      rail.appendChild(line);
      line.resize(2, 24);
      line.setBoundVariable('width', V('stepper/connector-width'));
      line.layoutGrow = 1;
      c.appendChild(rail);
      rail.layoutSizingVertical = 'FILL';
      c.appendChild(box);
    } else {
      c.appendChild(indicator(state));
      c.appendChild(box);
      const wrap = figma.createAutoLayout('VERTICAL', { name: 'Connector wrap' });
      wrap.fills = [];
      wrap.paddingTop = 15; // (indicator − line) / 2
      c.appendChild(wrap);
      wrap.appendChild(line);
      line.resize(48, 2);
      line.setBoundVariable('height', V('stepper/connector-width'));
      wrap.layoutGrow = 1;
      line.layoutSizingHorizontal = 'FILL';
      c.resize(240, c.height);
    }
    page.appendChild(c);
    parts.set(c.id, { label, desc, line: vertical ? line : line.parent });
    comps.push(c);
  }
}
const set = figma.combineAsVariants(comps, page);
set.name = 'Step';
set.description = '<baroni-step> inside <baroni-stepper>. Spec: packages/components/src/atoms/baroni-step/component.json. Docs: https://www.neybarao.com/baroni-ds/components/stepper/. State comes from the stepper\'s current attribute; Error = error attribute. Turn Connector off on the last step. In code the indicator shows the step number.';
const pLabel = set.addComponentProperty('Label', 'TEXT', 'Shipping');
const pDescOn = set.addComponentProperty('Description', 'BOOLEAN', true);
const pDesc = set.addComponentProperty('Description text', 'TEXT', 'Where to send it');
const pLine = set.addComponentProperty('Connector', 'BOOLEAN', true);
for (const c of set.children) {
  const r = parts.get(c.id);
  r.label.componentPropertyReferences = { characters: pLabel };
  r.desc.componentPropertyReferences = { characters: pDesc, visible: pDescOn };
  r.line.componentPropertyReferences = { visible: pLine };
}
set.layoutMode = 'HORIZONTAL';
set.layoutWrap = 'WRAP';
set.itemSpacing = 32;
set.counterAxisSpacing = 32;
set.paddingLeft = set.paddingRight = set.paddingTop = set.paddingBottom = 32;
set.resize(1120, 200);
set.primaryAxisSizingMode = 'FIXED';
set.counterAxisSizingMode = 'AUTO';
set.fills = [paint(V('color/background/canvas', 'Theme'))];
set.cornerRadius = 16;
set.x = 0; set.y = 120;

// Examples.
const variant = (state, o) => set.children.find((n) => n.name === `State=${state}, Orientation=${o}`);
const key = (inst, prefix) => Object.keys(inst.componentProperties).find((k) => k.startsWith(prefix));
const STEPS = [['Complete', 'Cart', 'Review your items'], ['Current', 'Shipping', 'Where to send it'], ['Upcoming', 'Payment', 'Card or bank transfer'], ['Upcoming', 'Review', 'Check and place the order']];
const example = (o, y) => {
  const f = figma.createAutoLayout(o === 'Horizontal' ? 'HORIZONTAL' : 'VERTICAL', { name: `Example: ${o.toLowerCase()} stepper` });
  f.paddingLeft = f.paddingRight = f.paddingTop = f.paddingBottom = 32;
  f.fills = [paint(V('color/background/surface', 'Theme'))];
  f.cornerRadius = 16;
  STEPS.forEach(([state, label, desc], i) => {
    const inst = variant(state, o).createInstance();
    f.appendChild(inst);
    inst.setProperties({ [key(inst, 'Label')]: label, [key(inst, 'Description text')]: desc, [key(inst, 'Connector')]: i < STEPS.length - 1, [key(inst, 'Description#')]: o === 'Vertical' });
    if (o === 'Horizontal' && i === STEPS.length - 1) inst.layoutSizingHorizontal = 'HUG';
    const num = inst.findOne((n) => n.name === 'Number');
    if (num) num.characters = String(i + 1);
  });
  if (o === 'Horizontal') { f.primaryAxisSizingMode = 'FIXED'; f.resize(880, f.height); }
  page.appendChild(f);
  f.x = 0; f.y = y;
  return f;
};
const h = example('Horizontal', set.y + set.height + 48);
const v = example('Vertical', h.y + h.height + 48);

const title = figma.createText();
title.name = 'Stepper';
title.fontName = { family: 'Geist', style: 'Regular' };
title.characters = 'Stepper';
title.fontSize = 40;
page.appendChild(title);
return { page: page.id, set: set.id, variants: set.children.length, examples: [h.id, v.id] };
