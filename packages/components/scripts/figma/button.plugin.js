// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Builds the 90 Button variants (Variant x State x Size) on the "Button" page inside a temporary
// "Button build" frame, every visual property bound to the button variables. Then combine them with
// figma.combineAsVariants, lay them out, and add the Label / Icon start / Icon end properties
// (see docs/tokens.md). Requires the Icon page (icon-glyphs.plugin.js) and the synced variables.
const VARIANTS = ['primary', 'secondary', 'tertiary', 'ghost', 'link'];
const STATES = ['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'];
const SIZES = { sm: { icon: 16, height: 32 }, md: { icon: 20, height: 40 }, lg: { icon: 24, height: 48 } };
const KEY = { Default: 'default', Hover: 'hover', Pressed: 'active', Focus: 'default', Disabled: 'default', Loading: 'default' };

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colName = Object.fromEntries(cols.map((c) => [c.id, c.name]));
const all = await figma.variables.getLocalVariablesAsync();
const C = (name) => {
  const v = all.find((x) => x.name === name && colName[x.variableCollectionId] === 'Component');
  if (!v) throw new Error(`missing Component variable ${name}`);
  return v;
};
const paint = (v) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', v);
await figma.loadFontAsync({ family: 'Geist', style: 'Medium' });

let page = figma.root.children.find((p) => p.name === 'Button');
if (!page) { page = figma.createPage(); page.name = 'Button'; }
await figma.setCurrentPageAsync(page);
let build = page.children.find((n) => n.name === 'Button build');
if (!build) { build = figma.createFrame(); build.name = 'Button build'; build.y = 2000; build.fills = []; build.clipsContent = false; }

const iconPage = figma.root.children.find((p) => p.name === 'Icon');
await iconPage.loadAsync();
const glyphs = iconPage.children.find((n) => n.name === 'Glyphs');
const startGlyph = glyphs.children.find((n) => n.name === 'Glyph/line/add');
const endGlyph = glyphs.children.find((n) => n.name === 'Glyph/line/arrow-right');

let created = 0;
for (const [size, { icon: iconPx, height }] of Object.entries(SIZES)) {
  for (const variant of VARIANTS) for (const state of STATES) {
    const name = `Variant=${variant[0].toUpperCase() + variant.slice(1)}, State=${state}, Size=${size}`;
    if (build.children.some((n) => n.name === name)) continue;
    const isLink = variant === 'link';
    const k = KEY[state];
    const disabled = state === 'Disabled';
    const textVar = disabled ? C('button/disabled/text') : C(`button/${variant}/text/${k}`);
    const c = figma.createComponent();
    c.name = name;
    c.layoutMode = 'HORIZONTAL';
    c.primaryAxisAlignItems = 'CENTER'; c.counterAxisAlignItems = 'CENTER';
    c.primaryAxisSizingMode = 'AUTO';
    c.setBoundVariable('itemSpacing', C('button/gap'));
    c.clipsContent = false;
    if (isLink) {
      c.counterAxisSizingMode = 'AUTO'; c.paddingLeft = c.paddingRight = 0; c.fills = [];
    } else {
      c.counterAxisSizingMode = 'FIXED';
      c.resize(100, height); c.setBoundVariable('height', C(`button/height/${size}`));
      c.setBoundVariable('paddingLeft', C(`button/padding-inline/${size}`));
      c.setBoundVariable('paddingRight', C(`button/padding-inline/${size}`));
      for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, C('button/radius'));
      c.fills = [paint(disabled ? C('button/disabled/background') : C(`button/${variant}/background/${k}`))];
      c.strokes = [paint(disabled ? C('button/disabled/border') : C(`button/${variant}/border/${k}`))];
      c.strokeAlign = 'INSIDE';
      c.setBoundVariable('strokeWeight', C('button/border-width'));
    }
    const makeIcon = (glyph, nodeName) => {
      const i = glyph.createInstance();
      i.name = nodeName; i.rescale(iconPx / 24);
      for (const n of i.findAll((n) => n.type === 'VECTOR')) {
        if (n.strokes.length) n.strokes = [paint(textVar)];
        if (n.fills.length) n.fills = [paint(textVar)];
      }
      i.visible = false;
      return i;
    };
    const label = figma.createText();
    label.name = 'Label';
    label.fontName = { family: 'Geist', style: 'Medium' };
    label.characters = 'Button';
    label.setBoundVariable('fontSize', C(`button/font-size/${size}`));
    label.setBoundVariable('lineHeight', C(`button/line-height/${size}`));
    label.setBoundVariable('fontWeight', C('button/font-weight'));
    label.fills = [paint(textVar)];
    if (isLink) label.textDecoration = 'UNDERLINE';
    c.appendChild(makeIcon(startGlyph, 'Icon start'));
    c.appendChild(label);
    c.appendChild(makeIcon(endGlyph, 'Icon end'));
    if (state === 'Loading') {
      label.opacity = 0;
      const sp = figma.createEllipse();
      sp.name = 'Spinner';
      c.appendChild(sp);
      sp.layoutPositioning = 'ABSOLUTE';
      sp.resize(iconPx, iconPx);
      sp.arcData = { startingAngle: 0, endingAngle: Math.PI * 1.5, innerRadius: 1 - 4 / iconPx };
      sp.fills = [paint(textVar)];
      sp.constraints = { horizontal: 'CENTER', vertical: 'CENTER' };
      sp.x = (c.width - iconPx) / 2; sp.y = (c.height - iconPx) / 2;
    }
    if (state === 'Focus') {
      // Focus ring: 2px stroke, 2px outside the edge (focus-ring width and offset).
      const r = figma.createRectangle();
      r.name = 'Focus ring';
      c.appendChild(r);
      r.layoutPositioning = 'ABSOLUTE';
      r.x = -2; r.y = -2; r.resize(c.width + 4, c.height + 4);
      r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' };
      r.fills = [];
      r.strokes = [paint(C('focus-ring/color'))];
      r.strokeAlign = 'OUTSIDE';
      r.setBoundVariable('strokeWeight', C('focus-ring/width'));
      r.cornerRadius = isLink ? 4 : 10;
    }
    build.appendChild(c);
    created++;
  }
}
return { build: build.id, created, total: build.children.length };
