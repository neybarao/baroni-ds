import { html } from 'lit';
import '../../packages/components/src/atoms/baroni-avatar/index.ts';
import { page, section, code } from '../foundations/_shared.js';
import { PHOTO } from './_avatar-photo.js';

const intro = 'Stands for a person or an entity with a photo, their initials, or a generic icon when neither is available.';
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const row = (content) => html`<div style="display:flex;flex-wrap:wrap;gap:var(--baroni-space-md);align-items:center">${content}</div>`;

export default { title: 'Components/Avatar', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { name: 'Ana Souza', src: '', size: 'md', shape: 'circle' },
  argTypes: { size: { control: 'select', options: SIZES }, shape: { control: 'inline-radio', options: ['circle', 'square'] } },
  render: (a) =>
    page('Avatar', intro, html`<div class="bf-card"><baroni-avatar name=${a.name} src=${a.src} size=${a.size} shape=${a.shape}></baroni-avatar></div>`, 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Avatar overview',
      intro,
      html`
        ${section(
          'Image, initials, icon',
          html`With ${code('src')} the avatar shows the photo. Without it (or when it fails to load) it shows the initials of ${code('name')}, then an icon.`,
          row(html`
            <baroni-avatar data-type="image" name="Ana Souza" src=${PHOTO}></baroni-avatar>
            <baroni-avatar data-type="initials" name="Ana Souza"></baroni-avatar>
            <baroni-avatar data-type="icon"></baroni-avatar>
            <baroni-avatar data-type="broken" name="Bruno Lima" src="data:image/png;base64,broken"></baroni-avatar>
          `),
        )}
        ${section(
          'Sizes',
          html`24, 32, 40, 48 and 64px. Avatars do not follow density.`,
          html`<div style="display:grid;gap:var(--baroni-space-md)">
            ${row(SIZES.map((s) => html`<baroni-avatar data-size=${s} size=${s} name="Ana Souza"></baroni-avatar>`))}
            ${row(SIZES.map((s) => html`<baroni-avatar size=${s} name="Ana Souza" src=${PHOTO}></baroni-avatar>`))}
            ${row(SIZES.map((s) => html`<baroni-avatar size=${s}></baroni-avatar>`))}
          </div>`,
        )}
        ${section(
          'Shapes',
          html`${code('circle')} for people, ${code('square')} for teams, organizations and projects.`,
          row(html`
            <baroni-avatar data-shape="circle" size="lg" name="Ana Souza"></baroni-avatar>
            <baroni-avatar data-shape="square" size="lg" shape="square" name="Design team"></baroni-avatar>
          `),
        )}
        ${section(
          'Decorative',
          html`When the name is written next to it, mark the avatar ${code('decorative')} so it is not read twice.`,
          html`<div style="display:flex;gap:var(--baroni-space-sm);align-items:center">
            <baroni-avatar data-decorative decorative size="sm" name="Ana Souza"></baroni-avatar><span>Ana Souza</span>
          </div>`,
        )}
      `,
      'Components',
    ),
};
