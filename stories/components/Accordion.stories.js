import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-accordion/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Collapsible sections. Each heading is a button that shows or hides its content.';
const items = (open = 0) => html`
  <baroni-accordion-item heading="Shipping" ?open=${open === 0}>Orders ship in 2 business days from our warehouse. You get a tracking link by email.</baroni-accordion-item>
  <baroni-accordion-item heading="Returns">Return any item within 30 days for a full refund. Unique phrase: quokka.</baroni-accordion-item>
  <baroni-accordion-item heading="Warranty">Every product has a 2-year warranty against defects.</baroni-accordion-item>
  <baroni-accordion-item heading="Gift cards" disabled>Gift cards are coming soon.</baroni-accordion-item>
`;

export default { title: 'Components/Accordion', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { exclusive: false },
  render: (a) => page('Accordion', intro, html`<div style="max-inline-size:36rem"><baroni-accordion ?exclusive=${a.exclusive}>${items()}</baroni-accordion></div>`, 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Accordion overview',
      intro,
      html`
        ${section('Several open', 'By default each section opens and closes on its own.', html`<div style="max-inline-size:36rem"><baroni-accordion data-acc="multi">${items()}</baroni-accordion></div>`)}
        ${section('One at a time', html`${code('exclusive')} closes the other sections when one opens.`, html`<div style="max-inline-size:36rem"><baroni-accordion data-acc="exclusive" exclusive>${items()}</baroni-accordion></div>`)}
      `,
      'Components',
    ),
};
