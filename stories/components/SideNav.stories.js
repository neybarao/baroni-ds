import { html } from 'lit';
import '../../packages/components/src/organisms/baroni-side-nav/index.ts';
import '../../packages/components/src/molecules/baroni-side-nav-group/index.ts';
import '../../packages/components/src/atoms/baroni-side-nav-item/index.ts';
import '../../packages/components/src/atoms/baroni-badge/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'The vertical navigation of an app: links, optionally in groups.';
const frame = (content) => html`<div style="display:flex;block-size:30rem;inline-size:16rem;margin-block:var(--baroni-space-lg);border:var(--baroni-border-width-sm) solid var(--baroni-color-border-subtle);border-radius:var(--baroni-radius-lg);background:var(--baroni-color-background-surface)">${content}</div>`;

export default { title: 'Components/Side navigation', parameters: { layout: 'fullscreen' } };

const app = (id, current = '#inbox') => html`<baroni-side-nav data-n=${id} label="Main" current-href=${current} style="inline-size:100%">
  <strong slot="header">Acme</strong>
  <baroni-side-nav-item href="#home" icon="home">Home</baroni-side-nav-item>
  <baroni-side-nav-item href="#inbox" icon="inbox">Inbox<baroni-badge slot="end" size="sm">12</baroni-badge></baroni-side-nav-item>
  <baroni-side-nav-item href="#calendar" icon="calendar">Calendar</baroni-side-nav-item>
  <baroni-side-nav-group label="Projects" collapsible icon="folder">
    <baroni-side-nav-item href="#baroni">Baroni</baroni-side-nav-item>
    <baroni-side-nav-item href="#website">Website</baroni-side-nav-item>
  </baroni-side-nav-group>
  <baroni-side-nav-group label="Settings">
    <baroni-side-nav-item href="#profile" icon="profile">Profile</baroni-side-nav-item>
    <baroni-side-nav-item href="#security" icon="lock">Security</baroni-side-nav-item>
  </baroni-side-nav-group>
  <span slot="footer">Signed in</span>
</baroni-side-nav>`;

export const Playground = {
  args: { current: '#inbox' },
  render: (a) => page('Side navigation', intro, frame(app('playground', a.current)), 'Components'),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Side navigation',
      intro,
      html`
        ${section('Default', html`Links, a ${code('collapsible')} group and a labeled group. ${code('current-href')} marks the current page.`, frame(app('default')))}
        ${section('Current page in a group', html`A collapsible group that holds the current page starts open.`, frame(app('nested', '#website')))}
      `,
      'Components',
    ),
};
