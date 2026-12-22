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
