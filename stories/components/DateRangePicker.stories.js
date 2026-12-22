import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-date-range-picker/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Type a start and an end date, or pick both in the calendar: first click the start, then the end.';

export default { title: 'Components/Date range picker', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Stay', start: '2026-12-22', end: '2026-12-27', min: '', max: '', size: 'md', required: false, disabled: false, helpText: 'Format: mm/dd/yyyy', errorText: '' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Date range picker',
      intro,
      html`<div class="bf-card" lang="en-US" style="max-inline-size:24rem;min-block-size:28rem">
        <baroni-date-range-picker label=${a.label} start=${a.start} end=${a.end} min=${a.min} max=${a.max} size=${a.size} ?required=${a.required} ?disabled=${a.disabled} help-text=${a.helpText} error-text=${a.errorText}></baroni-date-range-picker>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Date range picker overview',
      intro,
      html`
        ${section(
          'Basics',
          html`${code('start')} and ${code('end')} are ISO dates; the inputs show and read the page language's numeric format.`,
          html`<div lang="en-US" style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-date-range-picker data-case="stay" label="Stay" start="2026-12-22" end="2026-12-27" first-day="0" help-text="Format: mm/dd/yyyy"></baroni-date-range-picker>
            <baroni-date-range-picker data-case="empty" label="Campaign" min="2026-12-05" max="2026-12-28" first-day="0" help-text="Between Dec 5 and Dec 28."></baroni-date-range-picker>
          </div>`,
        )}
        ${section(
          'Language',
          '',
          html`<div lang="pt-BR" style="max-inline-size:24rem">
            <baroni-date-range-picker data-case="ptbr" label="Período" start="2026-03-02" end="2026-03-06" first-day="0" start-label="Data inicial" end-label="Data final" button-label="Escolher datas" dialog-label="Escolher datas" prev-label="Mês anterior" next-label="Próximo mês" invalid-label="Digite uma data válida." order-label="A data final deve ser igual ou posterior à inicial."></baroni-date-range-picker>
          </div>`,
        )}
        ${section(
          'States',
          '',
          html`<div lang="en-US" style="display:grid;gap:var(--baroni-space-lg);max-inline-size:24rem">
            <baroni-date-range-picker data-case="disabled" label="Disabled" start="2026-12-22" end="2026-12-27" disabled></baroni-date-range-picker>
            <baroni-date-range-picker data-case="error" label="Trip" start="2026-12-22" end="2026-12-27" error-text="No flights on these dates."></baroni-date-range-picker>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits the start and the end as two entries with the same ${code('name')}.`,
          html`<form data-form lang="en-US" style="display:grid;gap:var(--baroni-space-sm);max-inline-size:24rem;padding-block-end:24rem">
            <baroni-date-range-picker label="Leave" name="leave" start="2026-12-24" end="2026-12-31" required></baroni-date-range-picker>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
      `,
      'Components',
    ),
};
