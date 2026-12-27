import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-app-header';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Default',
  example({
    layout: 'column',
    html: `<baroni-app-header>
  <a slot="brand" href="#">Acme</a>
  <a href="#overview" aria-current="page">Overview</a>
  <a href="#projects">Projects</a>
  <a href="#reports">Reports</a>
  <baroni-button slot="actions" variant="ghost" icon-only icon-start="search" label="Search"></baroni-button>
  <baroni-avatar slot="actions" name="Ana Souza" size="sm"></baroni-avatar>
</baroni-app-header>`,
  }),
  'Put the logo or product name in the <code>brand</code> slot, the main links as plain <code>&lt;a&gt;</code> elements in the default slot, and actions in the <code>actions</code> slot. Mark the current page with <code>aria-current="page"</code>: it gets a heavier weight and a bar under it. When the links do not fit they scroll sideways. <code>sticky</code> keeps the bar at the top while the page scrolls.',
)}
${section(
  'With a side navigation on small screens',
  example({
    layout: 'column',
    html: `<baroni-app-header id="app-header" menu-button>
  <a slot="brand" href="#">Acme</a>
  <a href="#overview" aria-current="page">Overview</a>
  <a href="#projects">Projects</a>
</baroni-app-header>
<baroni-drawer id="app-drawer" label="Menu" placement="start">
  <baroni-side-nav label="Menu" current-href="#overview">
    <baroni-side-nav-item href="#overview" icon="home">Overview</baroni-side-nav-item>
    <baroni-side-nav-item href="#projects" icon="folder">Projects</baroni-side-nav-item>
  </baroni-side-nav>
</baroni-drawer>
<script>
  const header = document.getElementById('app-header');
  const drawer = document.getElementById('app-drawer');
  header.addEventListener('baroni-menu-toggle', (e) => (e.detail.expanded ? drawer.show() : drawer.hide()));
  drawer.addEventListener('baroni-hide', () => (header.menuExpanded = false));
</script>`,
  }),
  'With <code>menu-button</code>, bars narrower than 48em hide the links and show a menu button instead. It fires <code>baroni-menu-toggle</code> and keeps <code>aria-expanded</code> in step with <code>menu-expanded</code>: open a <code>baroni-drawer</code> holding the same links (for example a <code>baroni-side-nav</code>) and set <code>menuExpanded</code> back to false when the drawer closes.',
)}
${section(
  'Best practices',
  doDont(
    'Keep the top links to the few main areas of the app (up to about five) and put the rest in a side navigation. Use one header per page, and give its navigation a <code>nav-label</code> different from other navigation landmarks.',
    'Put forms, long text or many buttons in the bar: move secondary actions into a menu in the <code>actions</code> slot.',
  ),
)}
${referenceSections([tag])}
`;
