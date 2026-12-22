import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-segmented-control';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Text and icons',
  example({
    html: `
<baroni-segmented-control label="Period" value="week">
  <baroni-segment value="day">Day</baroni-segment>
  <baroni-segment value="week">Week</baroni-segment>
  <baroni-segment value="month">Month</baroni-segment>
</baroni-segmented-control>
<baroni-segmented-control label="View">
  <baroni-segment value="list" icon="list" label="List"></baroni-segment>
  <baroni-segment value="grid" icon="grid" label="Grid"></baroni-segment>
</baroni-segmented-control>`,
  }),
  'The control has no visible label, so <code>label</code> names the choice for assistive technology. Icon-only segments need their own <code>label</code>. Arrow keys move and select; Tab leaves the group.',
)}
${section(
  'Sizes and full width',
  example({
    html: `
<baroni-segmented-control label="Size" size="sm">
  <baroni-segment value="s">Small</baroni-segment>
  <baroni-segment value="m">Medium</baroni-segment>
</baroni-segmented-control>
<baroni-segmented-control label="Theme" full-width>
  <baroni-segment value="light">Light</baroni-segment>
  <baroni-segment value="dark">Dark</baroni-segment>
  <baroni-segment value="system">System</baroni-segment>
</baroni-segmented-control>`,
    stack: true,
  }),
  'Sizes match the button heights. <code>full-width</code> shares the width equally between segments.',
)}
${section(
  'In a form',
  example({
    html: `
<form>
  <baroni-segmented-control label="Theme" name="theme" value="light">
    <baroni-segment value="light">Light</baroni-segment>
    <baroni-segment value="dark">Dark</baroni-segment>
  </baroni-segmented-control>
</form>`,
  }),
  'It submits <code>name=value</code>, follows a disabled fieldset, and returns to its initial value when the form resets. Listen to <code>change</code> to react right away.',
)}
${section(
  'Best practices',
  doDont(
    'Use 2 to 5 short options for a setting or view that applies right away.',
    'Use it to switch between content panels (use tabs) or for long lists of options (use a radio group or a select).',
  ),
)}
${referenceSections([tag, 'baroni-segment'])}
`;
