import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-file-upload';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-file-upload label="Resume" name="resume" accept=".pdf,.docx" max-size="5000000" help-text="PDF or Word, up to 5 MB."></baroni-file-upload>`,
  }),
  'People choose a file with the button or drop it on the zone. Without <code>multiple</code>, a new file replaces the current one.',
)}
${section(
  'Several files',
  example({
    html: `
<baroni-file-upload label="Photos" name="photos" accept="image/*" multiple max-size="10000000" help-text="Images up to 10 MB each."></baroni-file-upload>`,
  }),
  'With <code>multiple</code>, new files are added to the list. Files that fail <code>accept</code> or <code>max-size</code> stay in the list with the reason, are not submitted, and fire <code>baroni-reject</code>.',
)}
${section(
  'States',
  example({
    html: `
<baroni-file-upload label="Disabled" disabled></baroni-file-upload>
<baroni-file-upload label="Contract" required error-text="Upload the signed contract."></baroni-file-upload>`,
    stack: true,
  }),
)}
${section(
  'Uploading',
  '<p>The component only collects files. Inside a <code>&lt;form&gt;</code>, each accepted file is submitted under <code>name</code> (use <code>enctype="multipart/form-data"</code>). To upload right away, listen to <code>change</code> and send <code>element.files</code> yourself; show progress with <code>baroni-progress</code> next to it.</p>',
)}
${section(
  'Best practices',
  doDont(
    'Say which types and sizes are accepted in the help text, and set the same rules with accept and max-size.',
    'Rely on dragging alone or hide the button; many people cannot drag, and the button is the keyboard path.',
  ),
)}
${referenceSections(tag)}
`;
