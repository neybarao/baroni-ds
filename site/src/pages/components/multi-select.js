import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-multi-select';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag))}
${section(
  'Basics',
  example({
    html: `
<baroni-multi-select label="Skills" name="skills" placeholder="Search skills">
  <option value="accessibility">Accessibility</option>
  <option value="design-systems" selected>Design systems</option>
  <option value="motion">Motion</option>
  <option value="research" selected>Research</option>
  <option value="typography">Typography</option>
</baroni-multi-select>`,
  }),
  'Put <code>&lt;option&gt;</code> elements inside, like a select; <code>selected</code> ones start chosen. Type to filter, press Enter or click to choose, and keep going: the list stays open. Chosen options show as tags; remove them with their button or Backspace in the empty field. <code>values</code> holds the chosen values and the form gets one entry per value.',
)}
${section(
  'Translation',
  example({
    html: `
<baroni-multi-select label="Habilidades" placeholder="Buscar" empty-label="Nenhum resultado" toggle-label="Mostrar opções" results-label="{count} resultados" selected-label="Selecionadas:" added-label="{option} adicionada" removed-label="{option} removida" remove-label="Remover">
  <option value="pesquisa">Pesquisa</option>
  <option value="escrita">Escrita</option>
</baroni-multi-select>`,
  }),
  'Every announced text has an attribute; translate them all.',
)}
${section(
  'Best practices',
  doDont(
    'Use it when people choose a few items from a long list, such as skills, tags or recipients.',
    'Use it for two to five options: a group of checkboxes shows every choice at once and needs no typing.',
  ),
)}
${referenceSections([tag])}
`;
