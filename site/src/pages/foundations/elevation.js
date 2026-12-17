import { section, codeBlock } from '../../lib/html.js';
import { group } from '../../lib/data.js';

export const description = 'Shadows that show what sits above what. Dark mode uses stronger shadows so the levels stay visible.';

export const body = () => `
${section(
  'Scale',
  `<div class="elevation-stage"><div class="elevation-grid">${group('elevation')
    .map((t) => `<div class="elevation-box" style="box-shadow:var(${t.cssVar})"><code>${t.name.replace('elevation.', '')}</code><span class="muted">${t.cssVar}</span></div>`)
    .join('')}</div></div>`,
  'Switch the theme in the header to see the dark values.',
)}
${section(
  'When to use',
  `<ul>
  <li><strong>none</strong>: flat content on the page.</li>
  <li><strong>xs, sm</strong>: cards and hover states.</li>
  <li><strong>md</strong>: dropdowns and popovers.</li>
  <li><strong>lg</strong>: sticky headers and drawers.</li>
  <li><strong>xl</strong>: dialogs.</li>
</ul>
${codeBlock(`.menu {
  background: var(--baroni-color-background-surface-raised);
  box-shadow: var(--baroni-elevation-md);
  z-index: var(--baroni-z-index-dropdown);
}`, 'css')}`,
)}
`;
