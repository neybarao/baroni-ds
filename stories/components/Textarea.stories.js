import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-textarea/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Multi-line text input with a visible label, optional help text and an error message. Works inside native forms.';
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;

export default { title: 'Components/Textarea', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Message', value: '', size: 'md', rows: 3, resize: 'vertical', placeholder: 'Write a message', helpText: 'Up to 500 characters.', errorText: '', required: false, disabled: false, readonly: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    resize: { control: 'inline-radio', options: ['vertical', 'none'] },
  },
  render: (a) =>
    page(
      'Textarea',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-textarea
          label=${a.label}
          value=${a.value}
          size=${a.size}
          rows=${a.rows}
          resize=${a.resize}
          placeholder=${a.placeholder}
          help-text=${a.helpText}
          error-text=${a.errorText}
          ?required=${a.required}
          ?disabled=${a.disabled}
          ?readonly=${a.readonly}
        ></baroni-textarea>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Textarea overview',
      intro,
      html`
        ${section(
          'States',
          html`The same states as the text field. ${code('error-text')} turns the field invalid and shows the message with an icon.`,
          grid([
            html`<baroni-textarea data-state="default" label="Default" placeholder="Placeholder" help-text="Help text"></baroni-textarea>`,
            html`<baroni-textarea data-state="filled" label="Filled" value="A short note about the project."></baroni-textarea>`,
            html`<baroni-textarea data-state="required" label="Required" required></baroni-textarea>`,
            html`<baroni-textarea data-state="error" label="Bio" value="Hi" error-text="Write at least 10 characters."></baroni-textarea>`,
            html`<baroni-textarea data-state="disabled" label="Disabled" value="Can't edit" disabled></baroni-textarea>`,
            html`<baroni-textarea data-state="readonly" label="Read only" value="Signed contract notes" readonly></baroni-textarea>`,
          ]),
        )}
        ${section(
          'Sizes and rows',
          html`${code('size')} sets the font and padding. ${code('rows')} sets the starting height. People can drag the corner to make it taller unless ${code('resize="none"')}.`,
          grid([
            ...['sm', 'md', 'lg'].map((s) => html`<baroni-textarea data-size=${s} size=${s} label="Size ${s}" placeholder="Placeholder"></baroni-textarea>`),
            html`<baroni-textarea data-rows="6" rows="6" resize="none" label="Six rows, fixed" placeholder="Placeholder"></baroni-textarea>`,
          ]),
        )}
        ${section(
          'In a form',
          'Values are submitted with the form, reset restores them, and native validation blocks submission.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-textarea label="Feedback" name="feedback" required></baroni-textarea>
            <baroni-textarea label="Notes" name="notes" value="None"></baroni-textarea>
            <div style="display:flex;gap:var(--baroni-space-sm)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
