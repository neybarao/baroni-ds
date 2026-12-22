import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-app-header/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import '../../packages/components/src/atoms/baroni-avatar/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'The top bar of an app: brand, main navigation and actions.';
const frame = (content, width = '100%') => html`<div style="inline-size:${width};margin-block:var(--baroni-space-lg);border:var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle);border-radius:var(--baroni-radius-lg);overflow:hidden">${content}</div>`;

const header = (id, extra = {}) => html`<baroni-app-header data-h=${id} ?menu-button=${extra.menu} nav-label="Main">
  <a slot="brand" href="#" style="font-weight:600;color:var(--baroni-color-text-primary);text-decoration:none">Acme</a>
  <a href="#overview" aria-current="page">Overview</a>
  <a href="#projects">Projects</a>
  <a href="#reports">Reports</a>
  <a href="#settings">Settings</a>
  <baroni-button slot="actions" variant="ghost" icon-only icon-start="search" label="Search"></baroni-button>
  <baroni-avatar slot="actions" name="Ana Souza" size="sm"></baroni-avatar>
</baroni-app-header>`;

export default { title: 'Components/App header', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'App header',
      intro,
      html`
        ${section('Default', html`Brand, links (the current page has ${code('aria-current="page"')}) and actions.`, frame(header('default')))}
        ${section('With a menu button', html`${code('menu-button')}: on narrow screens the links hide and the menu button opens your side navigation.`, frame(header('menu', { menu: true })))}
        ${section('Narrow', html`The same header at phone width.`, frame(header('narrow', { menu: true }), '22rem'))}
      `,
      'Components',
    ),
};
