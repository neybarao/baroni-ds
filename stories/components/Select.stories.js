import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-select/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Pick one option from a list. Uses the native select, so the option list is the platform’s own, also on phones. Put option elements inside it.';
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;
const countries = html`<option value="br">Brazil</option><option value="pt">Portugal</option><option value="us">United States</option>`;

export default { title: 'Components/Select', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Country', size: 'md', placeholder: 'Choose a country', helpText: 'Used for shipping.', errorText: '', required: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Select',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-select label=${a.label} size=${a.size} placeholder=${a.placeholder} help-text=${a.helpText} error-text=${a.errorText} ?required=${a.required} ?disabled=${a.disabled}>${countries}</baroni-select>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Select overview',
      intro,
      html`
        ${section(
          'States',
          html`${code('placeholder')} shows until something is chosen. ${code('error-text')} turns the field invalid and shows the message with an icon.`,
          grid([
            html`<baroni-select data-state="default" label="Default" placeholder="Choose a country" help-text="Help text">${countries}</baroni-select>`,
            html`<baroni-select data-state="filled" label="Filled" value="pt">${countries}</baroni-select>`,
            html`<baroni-select data-state="error" label="Plan" placeholder="Choose a plan" error-text="Choose a plan to continue."><option value="free">Free</option><option value="pro">Pro</option></baroni-select>`,
            html`<baroni-select data-state="disabled" label="Disabled" value="br" disabled>${countries}</baroni-select>`,
            html`<baroni-select data-state="groups" label="With groups"><optgroup label="Europe"><option value="pt">Portugal</option></optgroup><optgroup label="Americas"><option value="br">Brazil</option></optgroup></baroni-select>`,
          ]),
        )}
        ${section(
          'Sizes',
          'Heights match the text field and buttons (default: 32, 40 and 48px).',
          grid(['sm', 'md', 'lg'].map((s) => html`<baroni-select data-size=${s} size=${s} label="Size ${s}">${countries}</baroni-select>`)),
        )}
        ${section(
          'In a form',
          'The selected value is submitted, reset restores it, and a required select with a placeholder blocks submission until something is chosen.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-select label="Country" name="country" placeholder="Choose a country" required>${countries}</baroni-select>
            <div style="display:flex;gap:var(--baroni-space-sm)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
