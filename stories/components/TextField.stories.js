import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-text-field/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Single-line text input with a visible label, optional help text and an error message. Works inside native forms.';
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;

export default { title: 'Components/Text field', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Email', value: '', type: 'text', size: 'md', placeholder: 'name@example.com', helpText: 'We never share it.', errorText: '', required: false, disabled: false, readonly: false, iconStart: '' },
  argTypes: {
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (a) =>
    page(
      'Text field',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-text-field
          label=${a.label}
          value=${a.value}
          type=${a.type}
          size=${a.size}
          placeholder=${a.placeholder}
          help-text=${a.helpText}
          error-text=${a.errorText}
          ?required=${a.required}
          ?disabled=${a.disabled}
          ?readonly=${a.readonly}
          icon-start=${a.iconStart}
        ></baroni-text-field>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Text field overview',
      intro,
      html`
        ${section(
          'States',
          html`Focus draws the focus ring around the whole box. ${code('error-text')} turns the field invalid and shows the message with an icon.`,
          grid([
            html`<baroni-text-field data-state="default" label="Default" placeholder="Placeholder" help-text="Help text"></baroni-text-field>`,
            html`<baroni-text-field data-state="filled" label="Filled" value="Ada Lovelace"></baroni-text-field>`,
            html`<baroni-text-field data-state="required" label="Required" required></baroni-text-field>`,
            html`<baroni-text-field data-state="error" label="Username" value="ada" error-text="This username is taken. Try another one."></baroni-text-field>`,
            html`<baroni-text-field data-state="disabled" label="Disabled" value="Can't edit" disabled></baroni-text-field>`,
            html`<baroni-text-field data-state="readonly" label="Read only" value="ID-2041" readonly></baroni-text-field>`,
          ]),
        )}
        ${section(
          'Sizes',
          'Heights follow the density mode (default: 32, 40 and 48px), the same as buttons, so they line up in a row.',
          grid(['sm', 'md', 'lg'].map((s) => html`<baroni-text-field data-size=${s} size=${s} label="Size ${s}" placeholder="Placeholder"></baroni-text-field>`)),
        )}
        ${section(
          'With icons and actions',
          html`${code('icon-start')} takes an icon name. The ${code('end')} slot holds actions, such as an icon-only ghost button.`,
          grid([
            html`<baroni-text-field label="Search" type="search" icon-start="search" placeholder="Search projects"></baroni-text-field>`,
            html`<baroni-text-field label="Password" type="password" value="secret">
              <baroni-button slot="end" variant="ghost" size="sm" icon-only icon-start="visibility" label="Show password" type="button"></baroni-button>
            </baroni-text-field>`,
          ]),
        )}
        ${section(
          'In a form',
          'Values are submitted with the form, reset restores them, and native validation blocks submission.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-text-field label="Name" name="name" required></baroni-text-field>
            <baroni-text-field label="Email" name="email" type="email" value="ada@example.com"></baroni-text-field>
            <div style="display:flex;gap:var(--baroni-space-sm)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
