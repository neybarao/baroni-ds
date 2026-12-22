// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Creates "Glyph/{line|duotone}/{name}" components on the Icon page from Baroni Icons SVG geometry.
// Figma's text engine cannot draw the icon font (no ligatures from a non-installed font, no COLR),
// so Figma uses SVG copies of the same icons. Paths come from
// https://www.neybarao.com/baroni-icons/svg/line/{name}.svg (stroke 1.8, round caps and joins).
// Duotone = the first closed subpath filled at icon/duotone-opacity, under the line outline.
// Skips components that already exist. Add names to ICONS to extend the set.
// Variable ids: color/text/primary (Theme) and icon/duotone-opacity (Component) in the Baroni DS file.
const COLOR_VAR = 'VariableID:11:14';
const OPACITY_VAR = 'VariableID:15:13';
const ICONS = [
  ['add', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M12 7.8 V16.2 M7.8 12 H16.2'],
  ['remove', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M7.8 12 H16.2'],
  ['close', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M9 9 L15 15 M15 9 L9 15'],
  ['check-circle', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M7.8 12 L10.7 15 L16.3 9'],
  ['chevron-down', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M7.8 10.2 L12 14.5 L16.2 10.2'],
  ['chevron-up', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M7.8 13.8 L12 9.5 L16.2 13.8'],
  ['chevron-left', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M13.8 7.8 L9.5 12 L13.8 16.2'],
  ['chevron-right', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M10.2 7.8 L14.5 12 L10.2 16.2'],
  ['arrow-left', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M16 12 H8 M11.5 8.5 L8 12 L11.5 15.5'],
  ['arrow-right', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M8 12 H16 M12.5 8.5 L16 12 L12.5 15.5'],
  ['search', 'M3.5 10.7 a7.2 7.2 0 1 0 14.4 0 a7.2 7.2 0 1 0 -14.4 0 Z M15.8 15.8 L20.5 20.5'],
  ['info', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M12 11 V16 M12 7.5 V7.7'],
  ['warning', 'M10 4.5 Q12 1.2 14 4.5 L21 17.5 Q22.4 20.5 19 20.5 H5 Q1.6 20.5 3 17.5 Z M12 8.7 V13 M12 16.5 V16.7'],
  ['error', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M12 7.5 V13 M12 16.4 V16.6'],
  ['visibility', 'M2.5 12 Q7 5 12 5 Q17 5 21.5 12 Q17 19 12 19 Q7 19 2.5 12 Z M9 12 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z'],
  ['visibility-off', 'M2.5 12 Q7 5 12 5 Q17 5 21.5 12 Q17 19 12 19 Q7 19 2.5 12 Z M9 12 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z M4.5 4.5 L19.5 19.5'],
  ['calendar', 'M6.5 4.5 H17.5 Q20.5 4.5 20.5 7.5 V17.5 Q20.5 20.5 17.5 20.5 H6.5 Q3.5 20.5 3.5 17.5 V7.5 Q3.5 4.5 6.5 4.5 Z M4.5 10 H19.5 M8 3 V6.5 M16 3 V6.5 M8 14 H10 M14 14 H16'],
  ['menu', 'M7 3.5 H17 Q21 3.5 21 7.5 V16.5 Q21 20.5 17 20.5 H7 Q3 20.5 3 16.5 V7.5 Q3 3.5 7 3.5 Z M7 8 H17 M7 12 H17 M7 16 H17'],
  ['settings', 'M5 7 L7 5 L9 5.5 L10 3.5 H14 L15 5.5 L17 5 L19 7 L18.5 9 L20.5 10 V14 L18.5 15 L19 17 L17 19 L15 18.5 L14 20.5 H10 L9 18.5 L7 19 L5 17 L5.5 15 L3.5 14 V10 L5.5 9 Z M8.9 12 a3.1 3.1 0 1 0 6.2 0 a3.1 3.1 0 1 0 -6.2 0 Z'],
  ['home', 'M3.5 10.8 Q3.5 10 4.3 9.3 L10.6 3.9 Q12 2.7 13.4 3.9 L19.7 9.3 Q20.5 10 20.5 10.8 V18 Q20.5 21 17.5 21 H6.5 Q3.5 21 3.5 18 Z M9.3 20 V15 Q9.3 13.6 10.7 13.6 H13.3 Q14.7 13.6 14.7 15 V20'],
  ['upload', 'M5 16 H19 Q21 16 21 18 V19 Q21 21 19 21 H5 Q3 21 3 19 V18 Q3 16 5 16 Z M12 14 V3 M8 7 L12 3 L16 7'],
  ['download', 'M5 16 H19 Q21 16 21 18 V19 Q21 21 19 21 H5 Q3 21 3 19 V18 Q3 16 5 16 Z M12 3 V14 M8 10 L12 14 L16 10'],
  ['delete', 'M6 9 H18 L17.2 18.8 Q17 21 14.8 21 H9.2 Q7 21 6.8 18.8 Z M3.5 6.5 H20.5 M9.5 6.5 V5 Q9.5 3.5 11 3.5 H13 Q14.5 3.5 14.5 5 V6.5 M10 12 V17.5 M14 12 V17.5'],
  ['edit', 'M4 20 L4.8 16 L15.5 5.3 Q16.8 4 18.1 5.3 L18.7 5.9 Q20 7.2 18.7 8.5 L8 19.2 Z M13.3 7.5 L16.5 10.7'],
  ['bell', 'M5 15 Q6.5 13.5 6.5 10 V9 A5.5 5.5 0 0 1 17.5 9 V10 Q17.5 13.5 19 15 Q21 17.5 18 17.5 H6 Q3 17.5 5 15 Z M10 20 Q12 22 14 20'],
  ['share', 'M3.1 12 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 ZM15.4 5.7 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 ZM15.4 18.3 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z M7.8 10.9 L15.5 6.8 M7.8 13.1 L15.5 17.2'],
  ['archive', 'M6 4 H18 Q21 4 21 7 V17 Q21 20 18 20 H6 Q3 20 3 17 V7 Q3 4 6 4 Z M4 9 H20 M10 12.5 H14'],
  ['profile', 'M3 12 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 Z M9.4 9.5 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 Z M6.8 17 Q7.8 13.8 12 13.8 Q16.2 13.8 17.2 17'],
  ['inbox', 'M3 13.5 L6 5 H18 L21 13.5 V17 Q21 20 18 20 H6 Q3 20 3 17 Z M4.5 13 H8.5 L10.3 15 H13.7 L15.5 13 H19.5'],
];

const svgOf = (style, d) => {
  const stroke = `<path d="${d}" fill="none" stroke="#18181b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fill = style === 'duotone' ? `<path d="${d.slice(0, d.indexOf('Z') + 1)}" fill="#18181b"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${fill}${stroke}</svg>`;
};

let page = figma.root.children.find((p) => p.name === 'Icon');
if (!page) { page = figma.createPage(); page.name = 'Icon'; }
await figma.setCurrentPageAsync(page);
const color = await figma.variables.getVariableByIdAsync(COLOR_VAR);
const opacity = await figma.variables.getVariableByIdAsync(OPACITY_VAR);
let holder = page.children.find((n) => n.name === 'Glyphs');
if (!holder) { holder = figma.createFrame(); holder.name = 'Glyphs'; page.appendChild(holder); }
holder.x = 0; holder.y = 0; holder.resize(32 + ICONS.length * 56, 160); holder.fills = [];
const existing = new Set(holder.children.map((n) => n.name));
const created = [];
['line', 'duotone'].forEach((style, row) => ICONS.forEach(([name, d], col) => {
  const cname = `Glyph/${style}/${name}`;
  if (existing.has(cname)) return;
  const comp = figma.createComponent();
  comp.name = cname; comp.resize(24, 24); comp.fills = []; comp.clipsContent = false;
  const frame = figma.createNodeFromSvg(svgOf(style, d));
  [...frame.children].forEach((child, i) => {
    comp.appendChild(child);
    child.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
    child.name = style === 'duotone' && i === 0 ? 'Fill' : 'Outline';
    if (child.fills?.length) child.fills = child.fills.map((p) => figma.variables.setBoundVariableForPaint(p, 'color', color));
    if (child.strokes?.length) child.strokes = child.strokes.map((p) => figma.variables.setBoundVariableForPaint(p, 'color', color));
    if (child.name === 'Fill') child.setBoundVariable('opacity', opacity);
  });
  frame.remove();
  comp.description = `Baroni Icons, ${style} "${name}" (MIT). Code: <baroni-icon name="${name}"${style === 'line' ? '' : ' variant="duotone"'}>`;
  holder.appendChild(comp);
  comp.x = 32 + col * 56; comp.y = 32 + row * 72;
  created.push(comp.id);
}));
return { page: page.id, created };
