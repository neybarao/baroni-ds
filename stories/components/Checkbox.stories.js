import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-checkbox/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A single checkbox with a visible label, optional help text and an error message. Works inside native forms.';
const stack = (content) => html`<div style="display:grid;gap:var(--baroni-space-md);align-content:start">${content}</div>`;
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;

export default { title: 'Components/Checkbox', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Send me product updates', checked: false, indeterminate: false, size: 'md', helpText: 'About once a month.', errorText: '', required: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Checkbox',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-checkbox
          label=${a.label}
          ?checked=${a.checked}
          ?indeterminate=${a.indeterminate}
          size=${a.size}
          help-text=${a.helpText}
          error-text=${a.errorText}
          ?required=${a.required}
          ?disabled=${a.disabled}
        ></baroni-checkbox>
      </div>`,
      'Components',
    ),
};

const selectAll = (e) => {
  const group = e.target.closest('[data-group]');
  const items = [...group.querySelectorAll('baroni-checkbox[data-item]')];
  items.forEach((i) => (i.checked = e.target.checked));
};
const syncAll = (e) => {
  const group = e.target.closest('[data-group]');
  const items = [...group.querySelectorAll('baroni-checkbox[data-item]')];
  const all = group.querySelector('baroni-checkbox[data-all]');
  const n = items.filter((i) => i.checked).length;
  all.checked = n === items.length;
  all.indeterminate = n > 0 && n < items.length;
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Checkbox overview',
      intro,
      html`
        ${section(
          'States',
          html`Checked boxes show a check mark, mixed ones a dash, so the state never depends on color alone. ${code('error-text')} turns the checkbox invalid and shows the message with an icon.`,
          grid([
            stack([
              html`<baroni-checkbox data-state="unchecked" label="Unchecked" help-text="Help text"></baroni-checkbox>`,
              html`<baroni-checkbox data-state="checked" label="Checked" checked></baroni-checkbox>`,
              html`<baroni-checkbox data-state="indeterminate" label="Indeterminate" indeterminate></baroni-checkbox>`,
            ]),
            stack([
              html`<baroni-checkbox data-state="required" label="Required" required></baroni-checkbox>`,
              html`<baroni-checkbox data-state="error" label="I accept the terms" error-text="Accept the terms to continue."></baroni-checkbox>`,
              html`<baroni-checkbox data-state="disabled" label="Disabled" disabled></baroni-checkbox>`,
              html`<baroni-checkbox data-state="disabled-checked" label="Disabled checked" checked disabled></baroni-checkbox>`,
            ]),
          ]),
        )}
        ${section(
          'Sizes',
          'The box is 16px, or 24px in the large size and the label grows with it. Every row is at least 24px high so it is easy to hit.',
          stack(['sm', 'md', 'lg'].map((s) => html`<baroni-checkbox data-size=${s} size=${s} label="Size ${s}" checked></baroni-checkbox>`)),
        )}
        ${section(
          'Select all',
          html`A parent checkbox shows ${code('indeterminate')} when only some items are checked.`,
          html`<div data-group style="display:grid;gap:var(--baroni-space-xs)" @change=${(e) => (e.target.hasAttribute('data-all') ? selectAll(e) : syncAll(e))}>
            <baroni-checkbox data-all label="All fruits" indeterminate></baroni-checkbox>
            <div style="display:grid;gap:var(--baroni-space-xs);padding-inline-start:var(--baroni-space-lg)">
              <baroni-checkbox data-item label="Apple" checked></baroni-checkbox>
              <baroni-checkbox data-item label="Banana"></baroni-checkbox>
              <baroni-checkbox data-item label="Cherry"></baroni-checkbox>
            </div>
          </div>`,
        )}
        ${section(
          'In a form',
          'Checked boxes submit their value, reset restores them, and an unchecked required box blocks submission.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-checkbox label="I accept the terms" name="terms" value="yes" required></baroni-checkbox>
            <baroni-checkbox label="Newsletter" name="newsletter" checked></baroni-checkbox>
            <div style="display:flex;gap:var(--baroni-space-xs)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
