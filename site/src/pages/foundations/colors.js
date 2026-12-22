import { section, table, code, note, doDont, esc } from '../../lib/html.js';
import { tokens, group, shortValue } from '../../lib/data.js';

export const description = 'Colors are defined in OKLCH. Primitive scales hold raw values; semantic colors say what a color is for and change with the theme.';

const scales = ['brand', 'neutral', 'danger', 'success', 'warning', 'info'];
const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

const scale = (name) => `<p class="scale-name">${name}</p>
<div class="scale" role="list" aria-label="${name} scale">${steps
  .map((s) => {
    const t = tokens.find((x) => x.name === `color.${name}.${s}`);
    const fg = Number(s) >= 500 ? 'var(--baroni-color-white)' : 'var(--baroni-color-neutral-950)';
    return `<div class="scale-step" role="listitem" style="background:var(${t.cssVar});color:${fg}" title="${t.cssVar}: ${esc(t.value)}"><span>${s}</span><span>${t.source?.hex ?? ''}</span></div>`;
  })
  .join('')}</div>`;

const semanticGroup = (prefix) => {
  const rows = group(`color.${prefix}`).map((t) => [
    `<span class="swatch" style="background:var(${t.cssVar})"></span> ${code(t.cssVar)}`,
    t.modes ? esc(shortValue(t.modes.light)) : esc(shortValue({ source: t.source, value: t.value })),
    t.modes ? esc(shortValue(t.modes.dark)) : '',
  ]);
  return table(['Token', 'Light', 'Dark'], rows, 'token-table');
};

const pane = (theme) => `<div class="theme-pane" data-theme="${theme}">
  <p class="theme-pane-title">${theme === 'light' ? 'Light' : 'Dark'}</p>
  ${['background.canvas', 'background.surface', 'text.primary', 'text.secondary', 'brand.default', 'border.default']
    .map((n) => {
      const t = tokens.find((x) => x.name === `color.${n}`);
      return `<div class="color-row"><span class="chip" style="background:var(${t.cssVar})"></span><span><code>${n}</code><span class="muted">${esc(shortValue(t.modes[theme]))}</span></span></div>`;
    })
    .join('')}
</div>`;

export const body = () => `
${section(
  'How colors work',
  `<p>Three tiers keep colors consistent. <strong>Primitive</strong> scales (for example <code>color.neutral.900</code>) hold raw OKLCH values. <strong>Semantic</strong> colors (<code>color.text.primary</code>) point to a primitive and have one value per theme. <strong>Component</strong> colors (<code>button.primary.background.default</code>) point to semantic ones.</p>
${doDont('Use semantic tokens: <code>var(--baroni-color-text-secondary)</code>.', 'Use primitives or raw values in components: <code>var(--baroni-color-neutral-600)</code>, <code>#666</code>.')}
<div class="theme-pair">${pane('light')}${pane('dark')}</div>`,
)}
${section(
  'Palette',
  `<p>Each scale has 11 steps from 50 (lightest) to 950 (darkest), generated from one seed color with even lightness steps. Hover a step to see its value.</p>
${scales.map(scale).join('')}
${note('The brand seed is <code>#6855d7</code>, the Baroni brand color (shared with Baroni Icons). See <a href="../../theming/">Theming</a> to use your own.')}`,
)}
${section('Brand', semanticGroup('brand'), 'The main accent: primary buttons, selected controls, links.')}
${section('Background', semanticGroup('background'), '<code>canvas</code> is the page, <code>surface</code> holds content, <code>raised</code> floats above it and <code>sunken</code> sits below it.')}
${section('Text', semanticGroup('text'), 'Text and icon colors. <code>primary</code>, <code>secondary</code> and <code>brand</code> pass WCAG AA (4.5:1) on every background.')}
${section('Border', semanticGroup('border'))}
${section('Feedback', semanticGroup('feedback'), 'Status colors. Never rely on color alone: pair them with an icon or text.')}
${section(
  'Accessibility',
  `<p>Every foreground and background pair that components use is listed in <code>packages/tokens/contrast-pairs.json</code>, and the tests fail if one drops below WCAG AA: 4.5:1 for text and 3:1 for UI shapes, in both themes.</p>`,
)}
`;
