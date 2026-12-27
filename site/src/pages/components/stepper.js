import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-stepper';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

const steps = (attrs = '', desc = false, error = false) => `
<baroni-stepper label="Checkout progress"${attrs}>
  <baroni-step href="#"${desc ? ' description="Review your items"' : ''}>Cart</baroni-step>
  <baroni-step${desc ? ' description="Where to send it"' : ''}${error ? ' error' : ''}>Shipping</baroni-step>
  <baroni-step${desc ? ' description="Card or bank transfer"' : ''}>Payment</baroni-step>
  <baroni-step${desc ? ' description="Check and place the order"' : ''}>Review</baroni-step>
</baroni-stepper>`;

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>stepper</code> also registers <code>&lt;baroni-step&gt;</code>.')}
${section(
  'Default',
  example({ html: steps(' current="2"') }),
  'Put one <code>baroni-step</code> per step and set <code>current</code> to the number of the step the person is on (from 1). Steps before it show a check mark and are announced as completed; the current step has <code>aria-current="step"</code>. Give completed steps an <code>href</code> if people can go back to them.',
)}
${section(
  'Descriptions',
  example({ html: steps(' current="3"', true) }),
  'Use <code>description</code> for a short hint under the label. Keep labels to one or two words.',
)}
${section(
  'Error',
  example({ html: steps(' current="3"', false, true) }),
  'Set <code>error</code> on a step that needs attention, for example when a later check fails. It shows an exclamation mark and is announced as an error.',
)}
${section(
  'Vertical',
  example({ html: steps(' current="2" orientation="vertical"', true) }),
  'Use <code>orientation="vertical"</code> with many steps or long descriptions. A horizontal stepper that does not fit its container, for example on a phone, stacks its steps like this by itself, and goes back to one row when there is room.',
)}
${section(
  'Moving between steps',
  example({
    html: `<baroni-stepper id="flow" label="Sign-up progress" current="1">
  <baroni-step>Account</baroni-step>
  <baroni-step>Profile</baroni-step>
  <baroni-step>Confirm</baroni-step>
</baroni-stepper>
<p style="display:flex;gap:8px;margin-block-start:16px">
  <baroni-button variant="secondary" id="back">Back</baroni-button>
  <baroni-button id="next">Next</baroni-button>
</p>
<script>
  const flow = document.getElementById('flow');
  document.getElementById('next').onclick = () => (flow.current = Math.min(flow.current + 1, 4));
  document.getElementById('back').onclick = () => (flow.current = Math.max(flow.current - 1, 1));
</script>`,
  }),
  'The stepper only shows progress. Your page decides when to move on and updates <code>current</code>; when it does, move focus to the heading of the new step or first field so keyboard and screen reader users know the page changed.',
)}
${section(
  'Best practices',
  doDont(
    'Use a stepper for flows of three to six steps that people go through in order, with the same labels at the top of every step. Translate step-label, completed-label and error-label.',
    'Use it as navigation between unrelated pages (use tabs), or link to steps people have not reached yet.',
  ),
)}
${referenceSections([tag, 'baroni-step'])}
`;
