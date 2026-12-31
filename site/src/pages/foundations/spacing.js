import { section, table, code, esc } from '../../lib/html.js';
import { group, px } from '../../lib/data.js';

export const description = 'Everything sits on an 8pt grid. Spacing, sizes and radius use T-shirt names so values can change without renaming.';

export const body = () => `
${section(
  '8pt grid',
  `<ul class="checklist">
  <li>Spacing, heights and radius are multiples of 8px: 8, 16, 24, 32, 40, 48, 56, 64.</li>
  <li><code>4px</code> and <code>2px</code> are the only smaller steps, for tight gaps, small corners and fine details. <code>1px</code> is only for hairlines.</li>
  <li>Line-heights are always multiples of 8, even when font sizes are not.</li>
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
