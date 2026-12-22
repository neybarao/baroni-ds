import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-side-nav-item/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One side navigation link. Shown here outside a side nav so each kind is visible.';
const list = (content) => html`<div role="list" style="display:grid;gap:var(--baroni-space-3xs);inline-size:16rem;padding-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Side nav item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Side nav item',
      intro,
      html`${section(
        'Kinds',
        html`A link, the ${code('current')} page, a link with an ${code('icon')} and end content.`,
        list(html`
          <baroni-side-nav-item data-k="link" href="#a">Reports</baroni-side-nav-item>
          <baroni-side-nav-item data-k="current" href="#b" icon="home" current>Home</baroni-side-nav-item>
          <baroni-side-nav-item data-k="end" href="#c" icon="inbox">Inbox<baroni-badge slot="end" size="sm">3</baroni-badge></baroni-side-nav-item>
        `),
      )}`,
      'Components',
    ),
};
