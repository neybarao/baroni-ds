import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-progress';
const spinner = 'baroni-spinner';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag) + importSnippet(spinner))}
${section(
  'Determinate',
  example({
    html: `
<baroni-progress label="Uploading report.pdf" value="40" show-value></baroni-progress>
<baroni-progress label="Storage used" value="7.5" max="10" show-value></baroni-progress>`,
    stack: true,
  }),
  'Set <code>value</code> from 0 to <code>max</code> (100 by default). Always give a <code>label</code>: it names the bar for screen readers.',
)}
${section(
  'Indeterminate',
  example({ html: `<baroni-progress label="Preparing export"></baroni-progress>`, stack: true }),
  'Leave out <code>value</code> while the amount is unknown. Set it as soon as you know, so people can see how long is left.',
)}
${section(
  'Variants and sizes',
  example({
    html: `
<baroni-progress label="Backup complete" value="100" variant="success"></baroni-progress>
<baroni-progress label="Storage almost full" value="92" variant="warning" size="sm"></baroni-progress>
<baroni-progress label="Upload failed at 30%" value="30" variant="danger" size="sm"></baroni-progress>`,
    stack: true,
  }),
  'Say the status in the label; the color only reinforces it. <code>size="sm"</code> is 4px high, the default 8px.',
)}
${section(
  'Spinner',
  example({
    html: `
<baroni-spinner size="sm"></baroni-spinner>
<baroni-spinner></baroni-spinner>
<baroni-spinner size="lg" label="Loading comments"></baroni-spinner>`,
  }),
  'For a short wait of unknown length. The default label is "Loading"; translate it or say what loads. Inside a button, use the <code>loading</code> attribute of the button instead.',
)}
${section(
  'Best practices',
  doDont(
    'Use a bar when you know how much is done, and a spinner for short waits. Announce the end of a long task (a toast works).',
    'Show a spinner for more than a few seconds with no other feedback, or put several spinners on one screen.',
  ),
)}
${referenceSections([tag, spinner])}
`;
