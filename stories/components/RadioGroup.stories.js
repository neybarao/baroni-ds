import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-radio-group/index.ts';
import '../../packages/components/src/atoms/baroni-radio/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Lets people pick exactly one option. The group holds the label, the value and validation; each option is a baroni-radio.';
const grid = (content) => html`<div style="display:grid;gap:var(--baroni-space-xl);grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));align-items:start">${content}</div>`;
const options = (prefix = '') => html`
  <baroni-radio value="standard" label="${prefix}Standard"></baroni-radio>
  <baroni-radio value="express" label="${prefix}Express"></baroni-radio>
  <baroni-radio value="pickup" label="${prefix}Pick up in store"></baroni-radio>`;

export default { title: 'Components/Radio group', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Shipping', value: 'standard', size: 'md', orientation: 'vertical', helpText: 'Express arrives the next day.', errorText: '', required: false, disabled: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
  },
  render: (a) =>
    page(
      'Radio group',
      intro,
      html`<div class="bf-card" style="max-inline-size:32rem">
        <baroni-radio-group
          label=${a.label}
          value=${a.value}
          size=${a.size}
          orientation=${a.orientation}
          help-text=${a.helpText}
          error-text=${a.errorText}
          ?required=${a.required}
          ?disabled=${a.disabled}
        >${options()}</baroni-radio-group>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Radio group overview',
      intro,
      html`
        ${section(
          'States',
          html`The selected option shows a dot. Tab reaches the group once; the arrow keys move the selection. ${code('error-text')} marks the whole group invalid.`,
          grid([
            html`<baroni-radio-group data-state="default" label="Shipping" value="standard" help-text="Help text">${options()}</baroni-radio-group>`,
            html`<baroni-radio-group data-state="error" label="Size" required error-text="Choose a size.">
              <baroni-radio value="s" label="Small"></baroni-radio><baroni-radio value="m" label="Medium"></baroni-radio>
            </baroni-radio-group>`,
            html`<baroni-radio-group data-state="option-disabled" label="Plan" value="free">
              <baroni-radio value="free" label="Free"></baroni-radio>
              <baroni-radio value="team" label="Team (sold out)" disabled></baroni-radio>
              <baroni-radio value="pro" label="Pro"></baroni-radio>
            </baroni-radio-group>`,
            html`<baroni-radio-group data-state="disabled" label="Disabled group" value="express" disabled>${options()}</baroni-radio-group>`,
          ]),
        )}
        ${section(
          'Sizes and orientation',
          html`${code('size')} applies to every option. ${code('orientation="horizontal"')} lays short options out in a row.`,
          grid([
            ...['sm', 'md', 'lg'].map((s) => html`<baroni-radio-group data-size=${s} size=${s} label="Size ${s}" value="a"><baroni-radio value="a" label="Option A"></baroni-radio><baroni-radio value="b" label="Option B"></baroni-radio></baroni-radio-group>`),
            html`<baroni-radio-group data-orientation label="Horizontal" orientation="horizontal" value="yes"><baroni-radio value="yes" label="Yes"></baroni-radio><baroni-radio value="no" label="No"></baroni-radio></baroni-radio-group>`,
          ]),
        )}
        ${section(
          'In a form',
          'The selected value is submitted, reset restores it, and an empty required group blocks submission.',
          html`<form data-demo style="display:grid;gap:var(--baroni-space-md);max-inline-size:24rem"
            @submit=${(e) => { e.preventDefault(); e.target.querySelector('output').value = JSON.stringify(Object.fromEntries(new FormData(e.target))); }}>
            <baroni-radio-group label="Shipping" name="shipping" required>${options()}</baroni-radio-group>
            <div style="display:flex;gap:var(--baroni-space-sm)"><baroni-button>Submit</baroni-button><baroni-button type="reset" variant="secondary">Reset</baroni-button></div>
            <output class="bf-code"></output>
          </form>`,
        )}
      `,
      'Components',
    ),
};
