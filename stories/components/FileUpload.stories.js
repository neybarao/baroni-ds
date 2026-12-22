import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-file-upload/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Choose files with a button or by dropping them on the zone. The chosen files are listed with their size and a remove button.';

/** Demo files: real File objects with a given size, so the list shows realistic sizes. */
const file = (name, bytes, type) => new File([new Uint8Array(bytes)], name, { type });
const sample = () => [
  { file: file('annual-report-2026.pdf', 2_400_000, 'application/pdf'), error: '' },
  { file: file('team-photo.png', 840_000, 'image/png'), error: '' },
  { file: file('raw-footage.mov', 48_000_000, 'video/quicktime'), error: 'type' },
];

const uploading = () => [
  { file: file('brand-guide.pdf', 3_100_000, 'application/pdf'), error: '', progress: 64 },
  { file: file('logo.svg', 12_000, 'image/svg+xml'), error: '', progress: null },
  { file: file('cover.png', 920_000, 'image/png'), error: '', progress: 100 },
  { file: file('interview.mp4', 4_200_000, 'video/mp4'), error: 'upload', message: 'Upload failed. Try again.' },
];

/** Small SVG pictures, so the thumbnails show real image data. */
const picture = (name, color) =>
  new File([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${color}"/><circle cx="14" cy="14" r="6" fill="#fff8"/><path d="M0 40 16 22l10 10 6-6 8 8v6z" fill="#0004"/></svg>`], name, { type: 'image/svg+xml' });
const photos = () => [
  { file: picture('beach.svg', '#3a86c8'), error: '' },
  { file: picture('forest.svg', '#2f8f5b'), error: '', progress: 40 },
  { file: file('notes.pdf', 120_000, 'application/pdf'), error: '' },
];

/** Fake upload for the demo: moves every new file from 0 to 100 with setProgress. */
const simulate = (e) => {
  const el = e.currentTarget;
  for (const entry of el.entries) {
    if (entry.error || entry.progress !== undefined) continue;
    let p = 0;
    el.setProgress(entry.file, 0);
    const timer = setInterval(() => {
      p += 20;
      el.setProgress(entry.file, p);
      if (p >= 100) clearInterval(timer);
    }, 300);
  }
};

export default { title: 'Components/File upload', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Attachments', accept: '', multiple: true, maxSize: 5000000, required: false, disabled: false, helpText: 'Up to 5 MB each.', errorText: '' },
  render: (a) =>
    page(
      'File upload',
      intro,
      html`<div class="bf-card" style="max-inline-size:28rem">
        <baroni-file-upload
          label=${a.label}
          accept=${a.accept}
          ?multiple=${a.multiple}
          max-size=${a.maxSize}
          ?required=${a.required}
          ?disabled=${a.disabled}
          help-text=${a.helpText}
          error-text=${a.errorText}
        ></baroni-file-upload>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'File upload overview',
      intro,
      html`
        ${section(
          'Basics',
          html`${code('accept')} and ${code('max-size')} are checked for picked and dropped files. Refused files stay in the list with the reason and are not submitted.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:28rem">
            <baroni-file-upload data-case="resume" label="Resume" accept=".pdf,.docx" max-size="5000000" help-text="PDF or Word, up to 5 MB."></baroni-file-upload>
            <baroni-file-upload data-case="list" label="Attachments" multiple accept="image/*,.pdf" max-size="5000000" .entries=${sample()}></baroni-file-upload>
          </div>`,
        )}
        ${section(
          'Thumbnails',
          html`${code('thumbnails')} shows a preview of image files in place of the file icon. Other files keep the icon.`,
          html`<div style="max-inline-size:28rem">
            <baroni-file-upload data-case="thumbs" label="Photos" multiple thumbnails accept="image/*,.pdf" .entries=${photos()}></baroni-file-upload>
          </div>`,
        )}
        ${section(
          'Upload progress',
          html`The component does not upload. Your code calls ${code('setProgress(file, value)')} (0 to 100, or ${code('null')} while unknown) and ${code('setUploadError(file, message)')}. Files picked in the second example get a simulated upload.`,
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:28rem">
            <baroni-file-upload data-case="progress" label="Assets" multiple .entries=${uploading()}></baroni-file-upload>
            <baroni-file-upload data-case="simulate" label="Try it" multiple @change=${simulate}></baroni-file-upload>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div style="display:grid;gap:var(--baroni-space-xl);max-inline-size:28rem">
            <baroni-file-upload data-case="disabled" label="Disabled" disabled></baroni-file-upload>
            <baroni-file-upload data-case="error" label="Contract" required error-text="Upload the signed contract."></baroni-file-upload>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Each accepted file is submitted under ${code('name')}. Reset empties the list.`,
          html`<form data-form style="display:grid;gap:var(--baroni-space-sm);max-inline-size:28rem">
            <baroni-file-upload label="Receipts" name="receipts" multiple required accept="image/*,.pdf"></baroni-file-upload>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
      `,
      'Components',
    ),
};
