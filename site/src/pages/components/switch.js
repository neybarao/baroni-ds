import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-switch';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    layout: 'stack',
    html: `
<baroni-switch label="Notifications" checked></baroni-switch>
<baroni-switch label="Dark mode" help-text="Applies right away."></baroni-switch>
<baroni-switch label="Disabled" disabled></baroni-switch>`,
  }),
  'A switch is a native checkbox with <code>role="switch"</code>, so screen readers announce it as on or off.',
)}
${section(
  'Sizes',
  example({
    layout: 'stack',
    html: `
<baroni-switch size="sm" label="Small" checked></baroni-switch>
<baroni-switch size="md" label="Medium" checked></baroni-switch>
<baroni-switch size="lg" label="Large" checked></baroni-switch>`,
  }),
)}
${section(
  'Best practices',
  doDont('Use a switch for settings that apply at once.', 'Use a switch inside a form that needs a submit button. Use a <a href="../checkbox/">checkbox</a> instead.'),
)}
${referenceSections(tag)}
`;
