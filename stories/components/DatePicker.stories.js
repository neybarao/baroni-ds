import { html } from 'lit';
import '../../packages/components/src/molecules/baroni-date-picker/index.ts';
import { page, section, code } from '../foundations/_shared.js';

const intro = 'Type a date or pick it from the calendar that opens from the button in the field.';

export default { title: 'Components/Date picker', parameters: { layout: 'fullscreen' } };

export const Playground = {
  args: { label: 'Start date', value: '', min: '', max: '', size: 'md', required: false, disabled: false, readonly: false, helpText: 'Format: mm/dd/yyyy', errorText: '' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (a) =>
    page(
      'Date picker',
      intro,
      html`<div class="bf-card" style="max-inline-size:20rem;min-block-size:28rem">
        <baroni-date-picker
          lang="en-US"
          label=${a.label}
          value=${a.value}
          min=${a.min}
          max=${a.max}
          size=${a.size}
          ?required=${a.required}
          ?disabled=${a.disabled}
          ?readonly=${a.readonly}
          help-text=${a.helpText}
          error-text=${a.errorText}
        ></baroni-date-picker>
      </div>`,
      'Components',
    ),
};

export const Overview = {
  parameters: { controls: { disable: true } },
  render: () =>
    page(
      'Date picker overview',
      intro,
      html`
        ${section(
          'Basics',
          html`The value is ISO (${code('2026-12-22')}); the field shows and reads the page language's numeric format.`,
          html`<div lang="en-US" style="display:grid;gap:var(--baroni-space-lg);max-inline-size:20rem">
            <baroni-date-picker data-case="start" label="Start date" value="2026-12-22" first-day="0" help-text="Format: mm/dd/yyyy"></baroni-date-picker>
            <baroni-date-picker data-case="range" label="Delivery date" min="2026-12-05" max="2026-12-20" first-day="0" help-text="Between Dec 5 and Dec 20."></baroni-date-picker>
          </div>`,
        )}
        ${section(
          'Language',
          html`In Portuguese the field reads ${code('dd/mm/aaaa')}; translate the button and message labels.`,
          html`<div lang="pt-BR" style="max-inline-size:20rem">
            <baroni-date-picker data-case="ptbr" label="Data de nascimento" value="1990-03-15" first-day="0" button-label="Escolher data" dialog-label="Escolher data" prev-label="Mês anterior" next-label="Próximo mês" invalid-label="Digite uma data válida." help-text="Formato: dd/mm/aaaa"></baroni-date-picker>
          </div>`,
        )}
        ${section(
          'Sizes and states',
          '',
          html`<div lang="en-US" style="display:grid;gap:var(--baroni-space-lg);max-inline-size:20rem">
            <baroni-date-picker size="sm" label="Small" value="2026-12-22"></baroni-date-picker>
            <baroni-date-picker size="lg" label="Large" value="2026-12-22"></baroni-date-picker>
            <baroni-date-picker data-case="disabled" label="Disabled" value="2026-12-22" disabled></baroni-date-picker>
            <baroni-date-picker data-case="error" label="Check-in" value="2026-12-24" error-text="The hotel is full on this date."></baroni-date-picker>
          </div>`,
        )}
        ${section(
          'In a form',
          html`Submits the ISO date and returns to its initial value on reset.`,
          html`<form data-form lang="en-US" style="display:grid;gap:var(--baroni-space-sm);max-inline-size:20rem;padding-block-end:24rem">
            <baroni-date-picker label="Due date" name="due" value="2026-12-31" required></baroni-date-picker>
            <div><button type="reset">Reset</button></div>
          </form>`,
        )}
      `,
      'Components',
    ),
};
