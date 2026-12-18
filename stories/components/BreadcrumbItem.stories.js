import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-breadcrumb-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'One breadcrumb step. Shown here outside a breadcrumb so each kind is visible.';
const row = (content) => html`<div role="list" style="display:flex;gap:var(--baroni-space-lg);padding-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Breadcrumb item', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Breadcrumb item',
      intro,
      html`${section(
        'Kinds',
        html`A link (${code('href')}), the ${code('current')} page, and a link with an ${code('icon')}. Each one draws its separator unless it is the first child.`,
        row(html`
          <span><baroni-breadcrumb-item data-kind="link" href="#a">Projects</baroni-breadcrumb-item></span>
          <span><baroni-breadcrumb-item data-kind="current" current>Baroni</baroni-breadcrumb-item></span>
          <span><baroni-breadcrumb-item data-kind="icon" href="#home" icon="home">Home</baroni-breadcrumb-item></span>
        `),
      )}`,
      'Components',
    ),
};
