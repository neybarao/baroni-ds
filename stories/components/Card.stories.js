import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-card/index.ts';
import '../../packages/components/src/atoms/baroni-button/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Groups content about one subject: optional media, a heading, body text and footer actions.';
const grid = (content) => html`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(16rem,1fr));gap:var(--baroni-space-lg);padding-block:var(--baroni-space-lg)">${content}</div>`;
// Inline SVG placeholder so the story needs no network.
const media = html`<svg slot="media" viewBox="0 0 320 160" role="img" aria-label="Abstract cover" style="display:block;inline-size:100%;block-size:auto;background:var(--baroni-color-brand-subtle)"><circle cx="80" cy="80" r="48" fill="var(--baroni-color-brand-default)" opacity="0.5"></circle><rect x="160" y="40" width="120" height="80" rx="12" fill="var(--baroni-color-brand-default)" opacity="0.3"></rect></svg>`;

export default { title: 'Components/Card', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { variant: 'outlined', padding: 'md', heading: 'Baroni DS', href: '' },
  argTypes: { variant: { control: 'select', options: ['outlined', 'elevated', 'filled'] }, padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Card',
      intro,
      grid(html`<baroni-card variant=${a.variant} padding=${a.padding} heading=${a.heading} href=${a.href}>
        <p style="margin:0">Web components and tokens for every product.</p>
        <baroni-button slot="footer" variant="secondary" size="sm" type="button">Open</baroni-button>
      </baroni-card>`),
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Card overview',
      intro,
      html`
        ${section(
          'Variants',
          html`${code('outlined')} (default), ${code('elevated')} and ${code('filled')}.`,
          grid(['outlined', 'elevated', 'filled'].map((v) => html`<baroni-card data-variant=${v} variant=${v} heading=${v[0].toUpperCase() + v.slice(1)}>
            <p style="margin:0">A ${v} card groups content about one subject.</p>
          </baroni-card>`)),
        )}
        ${section(
          'Media and footer',
          html`Put an image in the ${code('media')} slot and actions in the ${code('footer')} slot.`,
          grid(html`<baroni-card data-media heading="Design tokens">
            ${media}
            <p style="margin:0">Colors, spacing and type in three tiers.</p>
            <baroni-badge slot="footer" variant="success">Stable</baroni-badge>
            <baroni-button slot="footer" variant="secondary" size="sm" type="button">Read more</baroni-button>
          </baroni-card>`),
        )}
        ${section(
          'Link',
          html`With ${code('href')} the whole card is clickable. The heading is the link text; footer buttons still work on their own.`,
          grid(html`<baroni-card data-link variant="elevated" heading="Components" href="#components">
            <p style="margin:0">Buttons, forms, overlays and more.</p>
            <baroni-button slot="footer" variant="ghost" size="sm" type="button" @click=${() => { window.__footerClicked = true; }}>Bookmark</baroni-button>
          </baroni-card>`),
        )}
        ${section(
          'Padding',
          html`${code('sm')}, ${code('md')} (default) and ${code('lg')}.`,
          grid(['sm', 'md', 'lg'].map((p) => html`<baroni-card data-padding=${p} padding=${p} heading="Padding ${p}"><p style="margin:0">Content.</p></baroni-card>`)),
        )}
      `,
      'Components',
    ),
};
