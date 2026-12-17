import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-text-field';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({ layout: 'stack', html: `<baroni-text-field label="Full name" placeholder="Ada Lovelace" help-text="As it appears on your ID."></baroni-text-field>` }),
  'Every field has a visible label. Help text is linked to the input, so screen readers read it too.',
)}
${section(
  'Types',
  example({
    layout: 'grid',
    html: `
<baroni-text-field label="Email" type="email" autocomplete="email"></baroni-text-field>
<baroni-text-field label="Password" type="password" autocomplete="current-password"></baroni-text-field>
<baroni-text-field label="Search" type="search" icon-start="search"></baroni-text-field>
<baroni-text-field label="Quantity" type="number" min="1" max="10" value="1"></baroni-text-field>`,
  }),
)}
${section(
  'Sizes',
  example({
    layout: 'stack',
    html: `
<baroni-text-field size="sm" label="Small"></baroni-text-field>
<baroni-text-field size="md" label="Medium"></baroni-text-field>
<baroni-text-field size="lg" label="Large"></baroni-text-field>`,
  }),
)}
${section(
  'States',
  example({
    layout: 'grid',
    html: `
<baroni-text-field label="Required" required></baroni-text-field>
<baroni-text-field label="Email" value="ada@" error-text="Enter a full email address, like name@example.com."></baroni-text-field>
<baroni-text-field label="Disabled" value="Not editable" disabled></baroni-text-field>
<baroni-text-field label="Read only" value="Copied value" readonly></baroni-text-field>`,
  }),
  '<code>error-text</code> makes the field invalid and shows the message with an icon. Required fields show a <code>*</code> and announce "required".',
)}
${section(
  'Best practices',
  doDont('Keep the label short and put extra guidance in help text.', 'Use the placeholder as the label. It disappears as soon as the user types.'),
)}
${referenceSections(tag)}
`;
