import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-accordion';
const item = 'baroni-accordion-item';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basic',
  example({
    html: `
<baroni-accordion>
  <baroni-accordion-item heading="Shipping" open>Orders ship in 2 business days. You get a tracking link by email.</baroni-accordion-item>
  <baroni-accordion-item heading="Returns">Return any item within 30 days for a full refund.</baroni-accordion-item>
  <baroni-accordion-item heading="Warranty">Every product has a 2-year warranty against defects.</baroni-accordion-item>
</baroni-accordion>`,
    stack: true,
  }),
  'Each heading is a button. Arrow Down and Arrow Up move between headings; Home and End jump to the first and last. Closed content can still be found with find in page, which opens its section.',
)}
${section(
  'One at a time',
  example({
    html: `
<baroni-accordion exclusive>
  <baroni-accordion-item heading="Step 1: Account" open>Create your account.</baroni-accordion-item>
  <baroni-accordion-item heading="Step 2: Team">Invite your team.</baroni-accordion-item>
  <baroni-accordion-item heading="Step 3: Billing" disabled>Available after step 2.</baroni-accordion-item>
</baroni-accordion>`,
    stack: true,
  }),
  '<code>exclusive</code> closes the other sections when one opens. Leave it off when people may want to compare sections.',
)}
${section(
  'Best practices',
  doDont(
    'Use short headings that say what is inside, and set <code>heading-level</code> to fit the page outline.',
    'Hide content that most people need; keep essential information visible.',
  ),
)}
${referenceSections([tag, item])}
`;
