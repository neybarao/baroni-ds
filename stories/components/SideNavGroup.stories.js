import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-side-nav-group/index.ts';
import '../../packages/components/src/atoms/baroni-side-nav-item/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'A group of side navigation links, with a label or a button that shows and hides them.';
const list = (content) => html`<div role="list" style="inline-size:16rem;padding-block:var(--baroni-space-lg)">${content}</div>`;

export default { title: 'Components/Side nav group', parameters: { layout: 'fullscreen' } };

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Side nav group',
      intro,
      html`
        ${section(
          'Label',
          html`Without ${code('collapsible')} the label is a heading over the links.`,
          list(html`<baroni-side-nav-group data-g="label" label="Settings">
            <baroni-side-nav-item href="#p">Profile</baroni-side-nav-item>
            <baroni-side-nav-item href="#s">Security</baroni-side-nav-item>
          </baroni-side-nav-group>`),
        )}
        ${section(
          'Collapsible',
          html`${code('collapsible')} makes the label a button; ${code('expanded')} shows the links.`,
          list(html`<baroni-side-nav-group data-g="collapsible" label="Projects" icon="folder" collapsible>
            <baroni-side-nav-item href="#b">Baroni</baroni-side-nav-item>
            <baroni-side-nav-item href="#w">Website</baroni-side-nav-item>
          </baroni-side-nav-group>`),
        )}
      `,
      'Components',
    ),
};
