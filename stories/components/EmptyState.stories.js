import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-empty-state/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Fills a place that has no content yet, says why, and offers the next step.';
const frame = (content) => html`<div style="border:1px dashed var(--baroni-color-border-default);border-radius:var(--baroni-radius-lg);max-inline-size:36rem">${content}</div>`;

export default { title: 'Components/Empty state', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { heading: 'No invoices yet', body: 'Invoices you send will show up here.', icon: 'inbox', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
  render: (a) =>
    page(
      'Empty state',
      intro,
      frame(html`<baroni-empty-state heading=${a.heading} icon=${a.icon} size=${a.size}>${a.body}<baroni-button slot="actions" variant="primary">Create invoice</baroni-button></baroni-empty-state>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Empty state overview',
      intro,
      html`
        ${section(
          'First use',
          html`Explain what will appear and offer the first action in the ${code('actions')} slot.`,
          frame(html`<baroni-empty-state data-es="first" heading="No invoices yet">
            Invoices you send will show up here, with their payment status.
            <baroni-button slot="actions" variant="primary" icon-start="add">Create invoice</baroni-button>
            <baroni-button slot="actions" variant="secondary">Import</baroni-button>
          </baroni-empty-state>`),
        )}
        ${section(
          'No results (small)',
          html`${code('size="sm"')} fits inside a card, a table or a panel.`,
          frame(html`<baroni-empty-state data-es="search" size="sm" icon="search" heading="No results for “tax”">Check the spelling or try other words.</baroni-empty-state>`),
        )}
        ${section(
          'Heading only, no icon',
          html`${code('icon=""')} hides the icon; parts with no content are not drawn.`,
          frame(html`<baroni-empty-state data-es="bare" icon="" heading="Nothing here"></baroni-empty-state>`),
        )}
      `,
      'Components',
    ),
};
