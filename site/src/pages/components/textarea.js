import { section, example } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-textarea';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({ layout: 'stack', html: `<baroni-textarea label="Message" placeholder="Tell us more" help-text="Up to 500 characters." maxlength="500"></baroni-textarea>` }),
)}
${section(
  'Rows and resize',
  example({
    layout: 'grid',
    html: `
<baroni-textarea label="Short note" rows="2"></baroni-textarea>
<baroni-textarea label="Fixed size" rows="4" resize="none"></baroni-textarea>`,
  }),
  '<code>rows</code> sets the starting height. <code>resize</code> controls whether the user can drag to resize.',
)}
${section(
  'States',
  example({
    layout: 'grid',
    html: `
<baroni-textarea label="Feedback" required error-text="Write at least one sentence."></baroni-textarea>
<baroni-textarea label="Disabled" value="Not editable" disabled></baroni-textarea>`,
  }),
)}
${referenceSections(tag)}
`;
