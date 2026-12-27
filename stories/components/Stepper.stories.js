import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-stepper/index.ts';
import '../../packages/components/src/atoms/baroni-step/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Shows the steps of a multi-step flow and where the person is in it.';
const box = (content, width = '48rem') => html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:${width}">${content}</div>`;
const checkout = (id, attrs = {}) => html`<baroni-stepper data-s=${id} label="Checkout progress" current=${attrs.current ?? 2} orientation=${attrs.orientation ?? 'horizontal'}>
  <baroni-step href=${attrs.links ? '#cart' : ''} description=${attrs.desc ? 'Review your items' : ''}>Cart</baroni-step>
  <baroni-step description=${attrs.desc ? 'Where to send it' : ''} ?error=${attrs.error}>Shipping</baroni-step>
  <baroni-step description=${attrs.desc ? 'Card or bank transfer' : ''}>Payment</baroni-step>
  <baroni-step description=${attrs.desc ? 'Check and place the order' : ''}>Review</baroni-step>
</baroni-stepper>`;

export default { title: 'Components/Stepper', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { current: 2, orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] }, current: { control: { type: 'number', min: 0, max: 5 } } },
  render: (a) => page('Stepper', intro, box(checkout('playground', { current: a.current, orientation: a.orientation, desc: true })), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Stepper',
      intro,
      html`
        ${section('Default', html`Set ${code('current')} to the number of the step the person is on. Steps before it show a check mark.`, box(checkout('default', { links: true })))}
        ${section('Descriptions', html`Add ${code('description')} for a short hint under each label.`, box(checkout('desc', { desc: true, current: 3 })))}
        ${section('Error', html`${code('error')} marks a step with a problem.`, box(checkout('error', { error: true, current: 3 })))}
        ${section('Vertical', html`${code('orientation="vertical"')} for long descriptions.`, box(checkout('vertical', { orientation: 'vertical', desc: true }), '24rem'))}
        ${section('Narrow', html`A horizontal stepper that does not fit stacks its steps.`, box(checkout('narrow', { links: true }), '18rem'))}
        ${section('Done', html`A ${code('current')} past the last step shows every step as completed.`, box(checkout('done', { current: 5 })))}
      `,
      'Components',
    ),
};
