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
  'Thumbnails',
  example({
    html: `
<baroni-file-upload label="Photos" accept="image/*" multiple thumbnails></baroni-file-upload>`,
  }),
  'With <code>thumbnails</code>, image files show a small preview in place of the file icon. The preview is made in the browser from the chosen file (nothing is uploaded) and released when the file is removed. It is decorative: the file name already names it.',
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
  example({
    html: `
<baroni-file-upload id="assets" label="Assets" multiple></baroni-file-upload>
<script type="module">
  const el = document.getElementById('assets');
  el.addEventListener('change', () => {
    for (const entry of el.entries) {
      if (entry.error || entry.progress !== undefined) continue;
      // Replace this timer with your upload (for example XMLHttpRequest upload.onprogress).
      let p = 0;
      el.setProgress(entry.file, 0);
      const timer = setInterval(() => {
        p += 20;
        el.setProgress(entry.file, p);
        if (p >= 100) clearInterval(timer);
      }, 300);
    }
  });
</script>`,
  }),
  'The component only collects files. Inside a <code>&lt;form&gt;</code>, each accepted file is submitted under <code>name</code> (use <code>enctype="multipart/form-data"</code>). To upload right away, listen to <code>change</code>, send each file yourself and report back: <code>setProgress(file, value)</code> draws a progress bar on that file (0 to 100, or <code>null</code> while the amount is unknown), and at 100 shows <code>done-label</code> with a check icon. <code>setUploadError(file, message)</code> shows the message on the file and keeps it out of the form. Both are announced to screen readers.',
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
