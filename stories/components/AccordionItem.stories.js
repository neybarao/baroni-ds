import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-accordion-item/index.ts';
import { page, section } from '../foundations/_shared.js';

const intro = 'One collapsible section. Usually inside baroni-accordion.';

export default { title: 'Components/Accordion item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Accordion item',
      intro,
      html`${section(
        'Closed, open, disabled',
        'A standalone item has a divider under it.',
        html`<div style="max-inline-size:36rem">
          <baroni-accordion-item data-item="closed" heading="Closed">Hidden until opened.</baroni-accordion-item>
          <baroni-accordion-item data-item="open" heading="Open" open>Visible content.</baroni-accordion-item>
          <baroni-accordion-item data-item="disabled" heading="Disabled" disabled>Cannot open.</baroni-accordion-item>
          <baroni-accordion-item data-item="level" heading="Level 2 heading" heading-level="2">Content.</baroni-accordion-item>
        </div>`,
      )}`,
      'Components',
    ),
};
