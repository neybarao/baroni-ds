import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-stepper/index.ts';
import '../../packages/components/src/atoms/baroni-step/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One step of a stepper. The stepper sets its number and state; each state is shown here.';

export default { title: 'Components/Step', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Step',
      intro,
      html`${section(
        'States',
        html`Complete (check mark), current (${code('aria-current="step"')}), upcoming, and ${code('error')}.`,
        html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:48rem">
          <baroni-stepper current="2" label="Step states">
            <baroni-step data-k="complete" href="#account">Account</baroni-step>
            <baroni-step data-k="current" description="In progress">Profile</baroni-step>
            <baroni-step data-k="error" error>Billing</baroni-step>
            <baroni-step data-k="upcoming">Done</baroni-step>
          </baroni-stepper>
        </div>`,
      )}`,
      'Components',
    ),
};
