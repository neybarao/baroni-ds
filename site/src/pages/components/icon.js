import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-icon';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Variants',
  example({
    html: `
<baroni-icon name="heart" size="lg"></baroni-icon>
<baroni-icon name="heart" size="lg" variant="filled"></baroni-icon>
<baroni-icon name="heart" size="lg" variant="duotone"></baroni-icon>`,
  }),
  'Browse every name on the <a href="../../foundations/icons/">Icons</a> page.',
)}
${section(
  'Weight',
  example({
    html: `
<baroni-icon name="settings" size="xl" weight="200"></baroni-icon>
<baroni-icon name="settings" size="xl" weight="400"></baroni-icon>
<baroni-icon name="settings" size="xl" weight="700"></baroni-icon>
<baroni-icon name="settings" size="xl" weight="900"></baroni-icon>`,
  }),
  'Line and duotone icons accept any stroke weight from 100 to 900.',
)}
${section(
  'Color',
  example({
    html: `
<baroni-icon name="check-circle" size="lg" style="color:var(--baroni-color-feedback-success-text)" label="Done"></baroni-icon>
<baroni-icon name="error" size="lg" style="color:var(--baroni-color-feedback-danger-text)" label="Error"></baroni-icon>
<baroni-icon name="star" size="lg" variant="duotone" style="--baroni-icon-duotone-color:var(--baroni-color-feedback-warning-solid)"></baroni-icon>`,
  }),
  'Icons use the current text color. <code>--baroni-icon-duotone-color</code> changes the fill layer of duotone icons.',
)}
${section(
  'Right to left',
  example({
    html: `
<div dir="rtl" style="display:flex;gap:var(--baroni-space-md)">
  <baroni-icon name="arrow-right" size="lg" flip-rtl></baroni-icon>
  <baroni-icon name="arrow-right" size="lg"></baroni-icon>
</div>`,
  }),
  'Add <code>flip-rtl</code> to directional icons (arrows, chevrons) so they mirror in right-to-left layouts.',
)}
${section(
  'Best practices',
  doDont('Label an icon when it conveys meaning on its own.', 'Label a decorative icon. For an icon-only button, label the button.'),
)}
${referenceSections(tag)}
`;
