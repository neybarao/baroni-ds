import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-radio-group/index.ts';
import '../../packages/components/src/atoms/baroni-radio/index.ts';
import { page } from '../foundations/_shared.js';

export default { title: 'Components/Radio', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Express', disabled: false },
  render: (a) =>
    page(
      'Radio',
      html`One option of a radio group. Always use it inside <code>baroni-radio-group</code>, which owns the value, the keyboard and validation. See Radio group for every state.`,
      html`<div class="bf-card" style="max-inline-size:24rem">
        <baroni-radio-group label="Shipping" value="standard">
          <baroni-radio value="standard" label="Standard"></baroni-radio>
          <baroni-radio value="express" label=${a.label} ?disabled=${a.disabled}></baroni-radio>
        </baroni-radio-group>
      </div>`,
      'Components',
    ),
};
