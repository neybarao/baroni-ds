import { section, table, code, esc } from '../../lib/html.js';
import { group, px } from '../../lib/data.js';

export const description = 'Everything sits on a base-4 grid. Spacing, sizes and radius use T-shirt names so values can change without renaming.';

export const body = () => `
${section(
  'Base-4 grid',
  `<ul class="checklist">
  <li>Spacing, heights and radius are multiples of 4px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.</li>
  <li><code>2px</code> is the only half-step, for borders and fine details. <code>1px</code> is only for hairlines.</li>
  <li>Line-heights are always multiples of 4, even when font sizes are not.</li>
  <li>Figma uses px; code uses rem (px / 16), converted at build time.</li>
</ul>`,
)}
${section(
  'Spacing',
  group('space')
    .map((t) => `<div class="bar-row"><code>${t.name.replace('space.', '')}</code><span class="muted">${px(t)}</span><div class="bar" style="inline-size:var(${t.cssVar})"></div></div>`)
    .join(''),
  'Use <code>--baroni-space-*</code> for padding, margins and gaps.',
)}
${section(
  'Radius',
  `<div class="radius-grid">${group('radius')
    .map((t) => `<div class="radius-box" style="border-radius:var(${t.cssVar})"><code>${t.name.replace('radius.', '')}</code><span class="muted">${px(t) || esc(t.value)}</span></div>`)
    .join('')}</div>`,
)}
${section(
  'Breakpoints',
  `${table(
    ['Token', 'Min width', 'Typical screens'],
    group('breakpoint').map((t, i) => [code(t.cssVar), px(t), ['Large phones', 'Tablets', 'Small laptops', 'Desktops', 'Wide screens'][i] ?? '']),
  )}
<p>Mobile-first: write the base styles for small screens and add <code>min-width</code> queries. CSS variables cannot be used inside media queries, so use the px values above.</p>`,
)}
${section(
  'Layers',
  table(
    ['Token', 'Value', 'Use'],
    group('z-index').map((t) => [code(t.cssVar), esc(t.value), esc(t.name.split('.').pop())]),
  ),
  'Named stacking layers, so overlays never fight over z-index numbers.',
)}
`;
