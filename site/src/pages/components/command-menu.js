import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-command-menu';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag), 'Importing <code>command-menu</code> also registers <code>&lt;baroni-command-group&gt;</code> and <code>&lt;baroni-command-item&gt;</code>.')}
${section(
  'Default',
  example({
    html: `<baroni-button id="open-commands" variant="secondary" icon-start="search">Search commands</baroni-button>
<baroni-command-menu id="commands" shortcut="k">
  <baroni-command-group label="Navigation">
    <baroni-command-item icon="home" value="home">Go to home</baroni-command-item>
    <baroni-command-item icon="inbox" value="inbox">Go to inbox</baroni-command-item>
    <baroni-command-item icon="calendar" value="calendar" keywords="schedule events">Go to calendar</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Actions">
    <baroni-command-item icon="add" value="new-project" keywords="create">New project</baroni-command-item>
    <baroni-command-item icon="archive" value="archive" disabled>Archive project</baroni-command-item>
  </baroni-command-group>
  <baroni-command-group label="Settings">
    <baroni-command-item icon="settings" value="settings" shortcut="⌘ ,">Open settings</baroni-command-item>
    <baroni-command-item icon="dark-mode" value="theme" keywords="dark light mode">Switch theme</baroni-command-item>
  </baroni-command-group>
</baroni-command-menu>
<script>
  const commands = document.getElementById('commands');
  document.getElementById('open-commands').onclick = () => commands.show();
  commands.addEventListener('baroni-select', (e) => console.log('chosen', e.detail.value));
</script>`,
  }),
  'Put <code>baroni-command-item</code> elements inside, grouped with <code>baroni-command-group</code>. Open the menu with <code>show()</code> or the <code>open</code> attribute; <code>shortcut="k"</code> also opens and closes it with Ctrl+K (⌘K on Mac). Typing filters the items: every word must appear in the label, the <code>value</code> or the <code>keywords</code>. Up and Down move through the matches, Enter or a click chooses one. Listen to <code>baroni-select</code> to run the action; the menu then closes, or goes to the item\'s <code>href</code>.',
)}
${section(
  'Server search',
  example({
    html: `<baroni-command-menu id="search-menu" no-filter label="Search people" placeholder="Search people…"></baroni-command-menu>
<baroni-button id="open-search" variant="secondary" icon-start="search">Search people</baroni-button>
<script>
  const menu = document.getElementById('search-menu');
  const people = ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Alves'];
  const render = (query) => {
    menu.replaceChildren(...people
      .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
      .map((name) => Object.assign(document.createElement('baroni-command-item'), { textContent: name, icon: 'profile' })));
  };
  render('');
  menu.addEventListener('baroni-input', (e) => render(e.detail.query));
  document.getElementById('open-search').onclick = () => menu.show();
</script>`,
  }),
  'With <code>no-filter</code> the menu shows every item it holds. Listen to <code>baroni-input</code>, fetch the matches and replace the items; the first one becomes active.',
)}
${section(
  'Best practices',
  doDont(
    'Start labels with a verb ("Go to inbox", "New project"), group them by kind, and add <code>keywords</code> for words people may type instead (synonyms, old names). Show the shortcut of an action when it has one.',
    'Make the command menu the only way to reach an action: it speeds up people who know it, so keep every action in the visible interface too.',
  ),
)}
${referenceSections([tag, 'baroni-command-group', 'baroni-command-item'])}
`;
