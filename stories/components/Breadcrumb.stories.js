import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-breadcrumb/index.ts';
import '../../packages/components/src/atoms/baroni-breadcrumb-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Shows where the current page sits in the site, with links to the pages above it.';
const box = (content, width = '40rem') => html`<div style="padding-block:var(--baroni-space-lg);max-inline-size:${width}">${content}</div>`;
const trail = (id, extra = {}) => html`<baroni-breadcrumb data-trail=${id}>
  <baroni-breadcrumb-item href="#home" icon=${extra.icon ? 'home' : ''}>Home</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#projects">Projects</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#design">Design systems</baroni-breadcrumb-item>
  <baroni-breadcrumb-item>Baroni</baroni-breadcrumb-item>
</baroni-breadcrumb>`;

const long = (id, max) => html`<baroni-breadcrumb data-trail=${id} max-items=${max}>
  <baroni-breadcrumb-item href="#home" icon="home">Home</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#workspace">Workspace</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#projects">Projects</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#design">Design systems</baroni-breadcrumb-item>
  <baroni-breadcrumb-item href="#components">Components</baroni-breadcrumb-item>
  <baroni-breadcrumb-item>Breadcrumb</baroni-breadcrumb-item>
</baroni-breadcrumb>`;

export default { title: 'Components/Breadcrumb', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Breadcrumb',
      intro,
      html`
        ${section(
          'Default',
          html`List the pages from the top level to the current page. The last item is the current page; give the others an ${code('href')}.`,
          box(trail('default')),
        )}
        ${section('Icon', html`Add ${code('icon')}, usually ${code('home')} on the first item.`, box(trail('icon', { icon: true })))}
        ${section(
          'Collapsed',
          html`With ${code('max-items')}, a longer trail shows the first item, a menu with the hidden pages and the last ${code('max-items - 1')} items.`,
          box(html`${long('collapsed', 4)}<div style="block-size:var(--baroni-space-md)"></div>${long('short-enough', 6)}`),
        )}
        ${section('Narrow space', 'Items wrap onto more lines instead of scrolling.', box(trail('narrow'), '12rem'))}
        ${section(
          'Right to left',
          'The separator mirrors in right-to-left pages.',
          html`<div dir="rtl">${box(trail('rtl'))}</div>`,
        )}
      `,
      'Components',
    ),
};
