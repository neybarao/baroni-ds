import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-pagination/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Moves between the pages of a long list or table.';

export default { title: 'Components/Pagination', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { page: 4, totalPages: 12, siblings: 1, boundaries: 1, compact: false },
  render: (a) =>
    page(
      'Pagination',
      intro,
      html`<div class="bf-card"><baroni-pagination page=${a.page} total-pages=${a.totalPages} siblings=${a.siblings} boundaries=${a.boundaries} ?compact=${a.compact}></baroni-pagination></div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Pagination overview',
      intro,
      html`
        ${section(
          'Buttons',
          html`Without ${code('href-template')} the items are buttons and fire ${code('baroni-change')}.`,
          html`<div style="display:grid;gap:var(--baroni-space-md)">
            <baroni-pagination data-p="buttons" page="1" total-pages="12"></baroni-pagination>
            <baroni-pagination data-p="middle" page="6" total-pages="12"></baroni-pagination>
            <baroni-pagination data-p="few" page="2" total-pages="4"></baroni-pagination>
          </div>`,
        )}
        ${section(
          'Links',
          html`With ${code('href-template="?page={page}"')} every page is a link.`,
          html`<baroni-pagination data-p="links" page="12" total-pages="12" href-template="#page-{page}"></baroni-pagination>`,
        )}
        ${section('Compact', html`${code('compact')} for narrow screens.`, html`<baroni-pagination data-p="compact" page="3" total-pages="10" compact></baroni-pagination>`)}
        ${section('Right to left', 'The chevrons mirror.', html`<div dir="rtl"><baroni-pagination data-p="rtl" page="2" total-pages="5" previous-label="السابق" next-label="التالي"></baroni-pagination></div>`)}
      `,
      'Components',
    ),
};
