import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-avatar';
const group = 'baroni-avatar-group';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag) + importSnippet(group))}
${section(
  'Image, initials, icon',
  example({
    html: `
<baroni-avatar name="Ana Souza" src="../../avatar-sample.svg"></baroni-avatar>
<baroni-avatar name="Ana Souza"></baroni-avatar>
<baroni-avatar></baroni-avatar>`,
  }),
  'Give <code>name</code> every time: it is the accessible name and the source of the initials. When <code>src</code> is missing or fails to load, the avatar shows the initials, then a generic icon.',
)}
${section(
  'Sizes',
  example({
    html: `
<baroni-avatar size="xs" name="Ana Souza"></baroni-avatar>
<baroni-avatar size="sm" name="Ana Souza"></baroni-avatar>
<baroni-avatar size="md" name="Ana Souza"></baroni-avatar>
<baroni-avatar size="lg" name="Ana Souza"></baroni-avatar>
<baroni-avatar size="xl" name="Ana Souza"></baroni-avatar>`,
  }),
  '24, 32, 40, 48 and 64px. Avatars are identity graphics, not controls, so they keep their size in every density.',
)}
${section(
  'Shapes',
  example({
    html: `
<baroni-avatar size="lg" name="Ana Souza"></baroni-avatar>
<baroni-avatar size="lg" shape="square" name="Design team"></baroni-avatar>`,
  }),
  'Circles for people, squares for teams, organizations and projects.',
)}
${section(
  'Avatar group',
  example({
    html: `
<baroni-avatar-group label="Project members" max="3">
  <baroni-avatar name="Ana Souza"></baroni-avatar>
  <baroni-avatar name="Bruno Lima"></baroni-avatar>
  <baroni-avatar name="Carla Dias"></baroni-avatar>
  <baroni-avatar name="Davi Rocha"></baroni-avatar>
  <baroni-avatar name="Eva Nunes"></baroni-avatar>
</baroni-avatar-group>`,
  }),
  'Avatars overlap by a fixed step of the grid, 4 to 16px by size. Past <code>max</code>, the rest are counted in a "+N" avatar. Translate its accessible text with <code>more-label</code>. On a surface other than the page, set <code>--baroni-avatar-ring-color</code> to that surface.',
)}
${section(
  'Best practices',
  doDont(
    'Mark the avatar <code>decorative</code> when the name is written right next to it, so it is not read twice.',
    'Rely on the avatar alone to identify someone in a list. Show the name too, or in a tooltip.',
  ),
)}
${referenceSections([tag, group])}
`;
