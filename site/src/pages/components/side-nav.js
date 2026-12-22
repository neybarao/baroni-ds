import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-side-nav';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

const nav = (current = '#inbox') => `
<div style="block-size: 26rem; inline-size: 16rem; border: 1px solid var(--baroni-color-border-subtle); border-radius: var(--baroni-radius-lg)">
  <baroni-side-nav label="Main" current-href="${current}" style="block-size: 100%">
    <baroni-side-nav-item href="#home" icon="home">Home</baroni-side-nav-item>
    <baroni-side-nav-item href="#inbox" icon="inbox">Inbox <baroni-badge slot="end" size="sm">12</baroni-badge></baroni-side-nav-item>
    <baroni-side-nav-item href="#calendar" icon="calendar">Calendar</baroni-side-nav-item>
    <baroni-side-nav-group label="Projects" icon="folder" collapsible>
      <baroni-side-nav-item href="#baroni">Baroni</baroni-side-nav-item>
      <baroni-side-nav-item href="#website">Website</baroni-side-nav-item>
    </baroni-side-nav-group>
    <baroni-side-nav-group label="Settings">
      <baroni-side-nav-item href="#profile" icon="profile">Profile</baroni-side-nav-item>
      <baroni-side-nav-item href="#security" icon="lock">Security</baroni-side-nav-item>
    </baroni-side-nav-group>
  </baroni-side-nav>
</div>`;

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>side-nav</code> also registers <code>&lt;baroni-side-nav-group&gt;</code> and <code>&lt;baroni-side-nav-item&gt;</code>.')}
${section(
  'Default',
  example({ html: nav() }),
  'Put <code>baroni-side-nav-item</code> links inside, and group them with <code>baroni-side-nav-group</code>. A group with only a <code>label</code> is a heading over its links; with <code>collapsible</code> the label is a button that shows and hides them. Set <code>current-href</code> to the current path (for example <code>location.pathname</code>) to mark the matching link with <code>aria-current="page"</code>, or set <code>current</code> on an item yourself. The side nav fills the height you give it and scrolls its links when they do not fit.',
)}
${section(
  'Current page in a group',
  example({ html: nav('#website') }),
  'A collapsible group that holds the current page starts open, so the current link is never hidden.',
)}
${section(
  'Header and footer',
  example({
    html: `<div style="block-size: 20rem; inline-size: 16rem; border: 1px solid var(--baroni-color-border-subtle); border-radius: var(--baroni-radius-lg)">
  <baroni-side-nav label="Main" current-href="#home" style="block-size: 100%">
    <strong slot="header">Acme</strong>
    <baroni-side-nav-item href="#home" icon="home">Home</baroni-side-nav-item>
    <baroni-side-nav-item href="#reports" icon="grid">Reports</baroni-side-nav-item>
    <baroni-button slot="footer" variant="ghost" size="sm">Sign out</baroni-button>
  </baroni-side-nav>
</div>`,
  }),
  'Use the <code>header</code> slot for a logo or a workspace switcher and the <code>footer</code> slot for the account menu. They stay in place while the links scroll.',
)}
${section(
  'On small screens',
  example({
    html: `<baroni-button id="open-nav" variant="secondary" icon-start="menu">Menu</baroni-button>
<baroni-drawer id="nav-drawer" label="Menu" placement="start">
  <baroni-side-nav label="Main" current-href="#home">
    <baroni-side-nav-item href="#home" icon="home">Home</baroni-side-nav-item>
    <baroni-side-nav-item href="#inbox" icon="inbox">Inbox</baroni-side-nav-item>
  </baroni-side-nav>
</baroni-drawer>
<script>
  document.getElementById('open-nav').onclick = () => document.getElementById('nav-drawer').show();
</script>`,
  }),
  'On phones, put the side nav in a <code>baroni-drawer</code> opened by a menu button. The drawer moves focus in, traps it and gives it back when it closes.',
)}
${section(
  'Best practices',
  doDont(
    'Keep labels short, use icons consistently (all top-level links or none), and group related links. Give each navigation landmark on the page its own <code>label</code>.',
    'Nest groups inside groups, or put actions such as "New project" among the links: put them in the header or footer slot as buttons.',
  ),
)}
${referenceSections([tag, 'baroni-side-nav-group', 'baroni-side-nav-item'])}
`;
