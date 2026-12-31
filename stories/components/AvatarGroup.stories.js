import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-avatar-group/index.ts';
import { page, section, code } from '../foundations/_shared.js';
import { PHOTO } from './_avatar-photo.js';

const intro = 'A row of overlapping avatars. Past max, the rest collapse into a "+N" avatar.';
const PEOPLE = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Davi Rocha', 'Eva Nunes', 'Felipe Melo'];
const people = (n = PEOPLE.length) =>
  PEOPLE.slice(0, n).map((p, i) => html`<baroni-avatar name=${p} src=${i === 0 ? PHOTO : ''}></baroni-avatar>`);

export default { title: 'Components/Avatar group', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { max: 3, size: 'md', shape: 'circle' },
  argTypes: { size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] }, shape: { control: 'inline-radio', options: ['circle', 'square'] } },
  render: (a) =>
    page(
      'Avatar group',
      intro,
      html`<div class="bf-card"><baroni-avatar-group label="Project members" max=${a.max} size=${a.size} shape=${a.shape}>${people()}</baroni-avatar-group></div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Avatar group overview',
      intro,
      html`
        ${section('All avatars', 'Each avatar overlaps the previous one by a fixed step of the grid.', html`<baroni-avatar-group data-group="all" label="Project members">${people(4)}</baroni-avatar-group>`)}
        ${section(
          'Overflow',
          html`With ${code('max="3"')}, three avatars show and the other three are counted in "+3".`,
          html`<baroni-avatar-group data-group="max" label="Project members" max="3">${people()}</baroni-avatar-group>`,
        )}
        ${section(
          'Sizes',
          html`${code('size')} on the group sets the size of every avatar.`,
          html`<div style="display:grid;gap:var(--baroni-space-md);justify-items:start">
            ${['xs', 'sm', 'md', 'lg', 'xl'].map((s) => html`<baroni-avatar-group data-size=${s} size=${s} max="4" label="Members">${people()}</baroni-avatar-group>`)}
          </div>`,
        )}
        ${section(
          'On another surface',
          html`Set ${code('--baroni-avatar-ring-color')} to the surface behind the group.`,
          html`<div style="padding:var(--baroni-space-md);background:var(--baroni-color-background-surface-sunken);border-radius:var(--baroni-radius-lg)">
            <baroni-avatar-group data-group="sunken" style="--baroni-avatar-ring-color:var(--baroni-color-background-surface-sunken)" label="Members" max="4">${people()}</baroni-avatar-group>
          </div>`,
        )}
      `,
      'Components',
    ),
};
