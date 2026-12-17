import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-switch/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Turns a setting on or off right away. Use a checkbox instead when the choice only applies after a form is submitted.';
const stack = (content) => html`<div style="display:grid;gap:var(--baroni-space-md);align-content:start">${content}</div>`;
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-lg);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;

export default { title: 'Components/Switch', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Email notifications', checked: false, size: 'md', helpText: 'Sent at most once a day.', errorText: '', required: false, disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Switch',
      intro,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-switch
          label=${a.label}
          ?checked=${a.checked}
          size=${a.size}
          help-text=${a.helpText}
          error-text=${a.errorText}
          ?required=${a.required}
          ?disabled=${a.disabled}
        ></baroni-switch>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Switch overview',
      intro,
      html`
        ${section(
          'States',
          html`The thumb moves to the end when the switch is on, so the state never depends on color alone. ${code('error-text')} shows a message with an icon.`,
          grid([
            stack([
              html`<baroni-switch data-state="off" label="Off" help-text="Help text"></baroni-switch>`,
              html`<baroni-switch data-state="on" label="On" checked></baroni-switch>`,
              html`<baroni-switch data-state="required" label="Required" required></baroni-switch>`,
            ]),
            stack([
              html`<baroni-switch data-state="error" label="Share my location" error-text="Location is needed for delivery."></baroni-switch>`,
              html`<baroni-switch data-state="disabled" label="Disabled" disabled></baroni-switch>`,
              html`<baroni-switch data-state="disabled-on" label="Disabled on" checked disabled></baroni-switch>`,
            ]),
          ]),
        )}
        ${section(
          'Sizes',
          'Tracks are 32, 40 or 48px wide. Every row is at least 24px high so it is easy to hit.',
          stack(['sm', 'md', 'lg'].map((s) => html`<baroni-switch data-size=${s} size=${s} label="Size ${s}" checked></baroni-switch>`)),
        )}
        ${section(
          'Right to left',
          html`With ${code('dir="rtl"')} the thumb starts on the right and moves left.`,
          html`<div dir="rtl" style="display:grid;gap:var(--baroni-space-md)"><baroni-switch data-rtl label="مفعّل" checked></baroni-switch></div>`,
        )}
        ${section(
          'In a form',
          'A switch that is on submits its value, and reset restores it.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-switch label="Public profile" name="public" value="yes"></baroni-switch>
            <baroni-switch label="Email notifications" name="notify" checked></baroni-switch>
            <div style="display:flex;gap:var(--baroni-space-sm)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
