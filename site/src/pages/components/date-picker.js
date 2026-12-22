import { section, example, doDont } from '../../lib/html.js';
import { specMeta, importSnippet, referenceSections, spec } from '../../lib/component.js';

const tag = 'baroni-date-picker';
export const description = spec(tag).summary;
export const meta = specMeta(tag);

export const body = () => `
${section('Import', importSnippet(tag) + '<p>The date picker import also registers <code>&lt;baroni-calendar&gt;</code>; import <code>@neybarao/baroni-components/calendar</code> to use the calendar on its own.</p>')}
${section(
  'Basics',
  example({
    html: `
<baroni-date-picker label="Start date" name="start" help-text="Format: mm/dd/yyyy"></baroni-date-picker>`,
  }),
  'People can type the date or open the calendar with the button (or Alt+Arrow Down). The value is always ISO (<code>2026-12-22</code>); the field shows and reads the numeric format of the page language.',
)}
${section(
  'Range',
  example({
    html: `
<baroni-date-picker label="Delivery date" min="2026-12-05" max="2026-12-20" help-text="Between December 5 and December 20."></baroni-date-picker>`,
  }),
  'Days outside <code>min</code> and <code>max</code> are disabled in the calendar. A typed date outside the range shows <code>range-label</code> and blocks the form.',
)}
${section(
  'Language',
  example({
    html: `
<div lang="pt-BR">
  <baroni-date-picker label="Data de nascimento" button-label="Escolher data" dialog-label="Escolher data" prev-label="Mês anterior" next-label="Próximo mês" invalid-label="Digite uma data válida." range-label="Escolha uma data dentro do intervalo." help-text="Formato: dd/mm/aaaa"></baroni-date-picker>
</div>`,
  }),
  'Month and day names, the week start and the typed format follow the page language. Translate the labels with the <code>*-label</code> attributes.',
)}
${section(
  'Calendar on its own',
  example({
    html: `
<baroni-calendar value="2026-12-22"></baroni-calendar>`,
  }),
  '<code>baroni-calendar</code> shows one month and fires <code>change</code> when a day is picked. Use it inline, for example next to a list of events.',
)}
${section(
  'Best practices',
  doDont(
    'Use it for dates near today or in a known range, and say the format in the help text.',
    'Use the calendar for dates far away, such as a birth date, as the only way in: typing is faster, so keep the input editable.',
  ),
)}
${referenceSections([tag, 'baroni-calendar'])}
`;
